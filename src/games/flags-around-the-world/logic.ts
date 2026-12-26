import { getTallyMs } from '@/utils/tokenTally';
import type { SettingsSchema, SettingsValues } from '../settings';
import type { GameActionContext, GameContext, Tiebreak } from '../types';
import { createFlagRound, FLAG_CONFIG, getLookalikes } from './flagRound';

export const CONFIG = {
    ...FLAG_CONFIG,
    FLAG_DURATION_MS: 1000,
    INTRO_MS: 3000,
    WAIT_MS: 5000,
    ANSWER_TIME_LIMIT_MS: 60_000,
    REVEAL_MS: 12_000,
    POINTS_PER_FLAG: 1,
    TOKEN_POINT_VALUE: 1,
} as const;

export const settings = {
    rounds: { type: 'number', label: 'Rounds', default: 3, min: 1, max: 6, step: 1 },
    repeats: {
        type: 'number',
        label: 'Times the flags play',
        help: 'Fewer is harder.',
        default: 3,
        min: 1,
        max: 3,
        step: 1,
    },
    hasLookalikes: {
        type: 'toggle',
        label: 'Look-alike flags',
        help: 'Some differ only by color. Turn this off if anyone finds colors hard to tell apart.',
        default: true,
    },
} satisfies SettingsSchema;

export type FlagsSettings = SettingsValues<typeof settings>;

/**
 * intro: a short countdown. memorize: the TV plays the flags. waiting: a blank pause.
 * answering: everyone secretly picks five from the grid. reveal: what was right, and who wins the round.
 * tally: after the last round, tokens are added to points.
 */
export type Stage = 'intro' | 'memorize' | 'waiting' | 'answering' | 'reveal' | 'tally';

export type Seat = {
    /** Running points, without tokens. */
    points: number;
    tokens: number;
    /** This round's picks so far. Secret until the reveal. */
    selection: string[];
    /** null until they lock in. */
    lockedInAt: number | null;
};

export type RoundResult = {
    sequence: string[];
    targets: string[];
    /** By player id. Only those who took part. */
    picks: Record<string, string[]>;
    roundScores: Record<string, number>;
    /** Who gets a token or, in a tiebreaker, who wins the match. */
    winnerIds: string[];
    /** Exactly one player found every target. Worth a second token. Never in a tiebreaker. */
    isCleanSweep: boolean;
};

export type FlagsState = {
    stage: Stage;
    /** A tiebreaker counts as one more. */
    round: number;
    /** When the stage moves on by itself. */
    endsAt: number;
    /** Secret from phones until the reveal. */
    sequence: string[];
    /** Secret from everyone until the reveal. */
    targets: string[];
    /** Secret until the answering starts. */
    grid: string[];
    /** The sequences of earlier rounds. */
    usedFlags: string[];
    /** Who plays the tiebreaker. Empty in a normal round. */
    tiebreakIds: string[];
    result: RoundResult | null;
    isOver: boolean;
    seats: Record<string, Seat>;
};

export type FlagsAction =
    /** Sent on every tap, so the picks count even if time runs out. Answers name their round, so a late one is ignored. */
    | { type: 'updateSelection'; round: number; flags: string[] }
    | { type: 'lockIn'; round: number; flags: string[] }
    /** From the host. Names the deadline that ran out, so a late timer can't end the next stage. */
    | { type: 'timeUp'; endsAt: number }
    /** From the host: stop waiting for players who have lost connection. */
    | { type: 'skipAway' };

export const createInitialState = ({ players, settings, now }: GameContext<FlagsSettings>): FlagsState => ({
    stage: 'intro',
    round: 1,
    endsAt: now + CONFIG.INTRO_MS,
    ...createFlagRound([], settings.hasLookalikes),
    usedFlags: [],
    tiebreakIds: [],
    result: null,
    isOver: false,
    seats: Object.fromEntries(
        players.map((player) => [player.id, { points: 0, tokens: 0, selection: [], lockedInAt: null }]),
    ),
});

const mapSeats = (state: FlagsState, update: (seat: Seat, id: string) => Seat) =>
    Object.fromEntries(Object.entries(state.seats).map(([id, seat]) => [id, update(seat, id)]));

export const getTotal = ({ points, tokens }: Pick<Seat, 'points' | 'tokens'>) =>
    points + tokens * CONFIG.TOKEN_POINT_VALUE;

/** Everyone, or only the tied players in a tiebreaker. */
export const getPlayingIds = ({ tiebreakIds, seats }: { tiebreakIds: string[]; seats: Record<string, unknown> }) =>
    tiebreakIds.length > 0 ? tiebreakIds : Object.keys(seats);

const startRound = (state: FlagsState, tiebreakIds: string[], settings: FlagsSettings, now: number): FlagsState => {
    const usedFlags = [...state.usedFlags, ...state.sequence];
    return {
        ...state,
        stage: 'intro',
        round: state.round + 1,
        endsAt: now + CONFIG.INTRO_MS,
        ...createFlagRound(usedFlags, settings.hasLookalikes),
        usedFlags,
        tiebreakIds,
        result: null,
        seats: mapSeats(state, (seat) => ({ ...seat, selection: [], lockedInAt: null })),
    };
};

/** Best score, then whoever locked in first. Players who all ran out of time share it. */
const getWinnerIds = (state: FlagsState, roundScores: Record<string, number>) => {
    const best = Math.max(...Object.values(roundScores));
    // A token has to be earned, but a tiebreaker must be won by someone.
    if (best === 0 && state.tiebreakIds.length === 0) return [];
    const tied = Object.keys(roundScores).filter((id) => roundScores[id] === best);
    const lockTimeOf = (id: string) => state.seats[id]?.lockedInAt ?? Infinity;
    const earliest = Math.min(...tied.map(lockTimeOf));
    return tied.filter((id) => lockTimeOf(id) === earliest);
};

const revealRound = (state: FlagsState, now: number): FlagsState => {
    const { sequence, targets, tiebreakIds } = state;
    const picks = Object.fromEntries(getPlayingIds(state).map((id) => [id, state.seats[id]?.selection ?? []]));
    const roundScores = Object.fromEntries(
        Object.entries(picks).map(([id, flags]) => [
            id,
            flags.filter((flag) => targets.includes(flag)).length * CONFIG.POINTS_PER_FLAG,
        ]),
    );
    const winnerIds = getWinnerIds(state, roundScores);
    const isTiebreaker = tiebreakIds.length > 0;
    const perfectIds = Object.keys(picks).filter((id) => targets.every((flag) => picks[id]?.includes(flag)));
    const isCleanSweep = !isTiebreaker && perfectIds.length === 1;
    return {
        ...state,
        stage: 'reveal',
        endsAt: now + CONFIG.REVEAL_MS,
        result: { sequence, targets, picks, roundScores, winnerIds, isCleanSweep },
        // A tiebreaker only decides first place.
        seats: isTiebreaker
            ? state.seats
            : mapSeats(state, (seat, id) => ({
                  ...seat,
                  points: seat.points + (roundScores[id] ?? 0),
                  tokens: seat.tokens + (winnerIds.includes(id) ? getTokensWon({ isCleanSweep }) : 0),
              })),
    };
};

/** What each winner of the round gets. */
export const getTokensWon = ({ isCleanSweep }: Pick<RoundResult, 'isCleanSweep'>) => (isCleanSweep ? 2 : 1);

/** The totals are final. A tie for first gets one tiebreaker. */
const settleMatch = (state: FlagsState, settings: FlagsSettings, now: number): FlagsState => {
    const best = Math.max(...Object.values(state.seats).map(getTotal));
    const leaderIds = Object.keys(state.seats).filter((id) => getTotal(state.seats[id]!) === best);
    return leaderIds.length > 1 ? startRound(state, leaderIds, settings, now) : { ...state, isOver: true };
};

const endRound = (state: FlagsState, settings: FlagsSettings, now: number): FlagsState => {
    if (state.tiebreakIds.length > 0) return { ...state, isOver: true };
    if (state.round < settings.rounds) return startRound(state, [], settings, now);
    const mostTokens = Math.max(...Object.values(state.seats).map((seat) => seat.tokens));
    if (mostTokens === 0) return settleMatch(state, settings, now);
    return { ...state, stage: 'tally', endsAt: now + getTallyMs(mostTokens) };
};

const isSelection = (flags: unknown, grid: string[]): flags is string[] =>
    Array.isArray(flags) &&
    flags.length <= CONFIG.TARGET_COUNT &&
    new Set(flags).size === flags.length &&
    flags.every((flag) => grid.includes(flag));

export const reduce = (
    state: FlagsState,
    action: FlagsAction,
    { senderId, now, settings, players }: GameActionContext<FlagsSettings>,
): FlagsState => {
    const { stage, seats, grid } = state;
    if (state.isOver) return state;

    if (senderId === null) {
        if (action.type === 'timeUp' && action.endsAt === state.endsAt) {
            switch (stage) {
                case 'intro': {
                    const playMs = CONFIG.SEQUENCE_LENGTH * CONFIG.FLAG_DURATION_MS * settings.repeats;
                    return { ...state, stage: 'memorize', endsAt: now + playMs };
                }
                case 'memorize':
                    return { ...state, stage: 'waiting', endsAt: now + CONFIG.WAIT_MS };
                case 'waiting':
                    return { ...state, stage: 'answering', endsAt: now + CONFIG.ANSWER_TIME_LIMIT_MS };
                case 'answering':
                    return revealRound(state, now);
                case 'reveal':
                    return endRound(state, settings, now);
                case 'tally':
                    return settleMatch(state, settings, now);
            }
        }
        if (action.type === 'skipAway' && stage === 'answering') {
            const waitingFor = getPlayingIds(state).filter((id) => seats[id]?.lockedInAt === null);
            const isAway = (id: string) => !players.some((player) => player.id === id && player.isConnected);
            return waitingFor.every(isAway) ? revealRound(state, now) : state;
        }
        return state;
    }

    if (action.type !== 'updateSelection' && action.type !== 'lockIn') return state;
    const seat = seats[senderId];
    if (!seat || stage !== 'answering' || action.round !== state.round || seat.lockedInAt !== null) return state;
    if (!getPlayingIds(state).includes(senderId) || !isSelection(action.flags, grid)) return state;

    const isLockingIn = action.type === 'lockIn';
    if (isLockingIn && action.flags.length !== CONFIG.TARGET_COUNT) return state;
    const next = {
        ...state,
        seats: { ...seats, [senderId]: { ...seat, selection: action.flags, lockedInAt: isLockingIn ? now : null } },
    };
    const isEveryoneIn = getPlayingIds(next).every((id) => next.seats[id]?.lockedInAt !== null);
    return isEveryoneIn ? revealRound(next, now) : next;
};

/** The wrong flag that caught the most players. null if nobody picked one. */
export const getTrap = ({ picks, targets, sequence }: RoundResult) => {
    const wrong = Object.values(picks)
        .flat()
        .filter((flag) => !targets.includes(flag));
    const countOf = (flag: string) => wrong.filter((other) => other === flag).length;
    const [flag] = [...new Set(wrong)].sort((a, b) => countOf(b) - countOf(a));
    if (flag === undefined) return null;
    const lookalikes = getLookalikes([flag]);
    return {
        flag,
        playerIds: Object.keys(picks).filter((id) => picks[id]?.includes(flag)),
        /** What they probably remembered. */
        twin: sequence.find((other) => lookalikes.includes(other)) ?? null,
    };
};

/** When each part of the reveal starts, in ms after answering ends. Phones use it too, so they don't get ahead of the TV. */
export const getRevealBeats = (result: RoundResult) => {
    const flagsAt = 500;
    const flagStepMs = 1000;
    const trapAt = flagsAt + flagStepMs * CONFIG.TARGET_COUNT + 200;
    return { flagsAt, flagStepMs, trapAt, tokenAt: getTrap(result) ? trapAt + 2600 : trapAt };
};

export type PublicSeat = Pick<Seat, 'points' | 'tokens'> & { hasLockedIn: boolean };
export type FlagsPublic = Pick<FlagsState, 'stage' | 'round' | 'endsAt' | 'tiebreakIds' | 'result' | 'isOver'> & {
    /** null until the answering starts. */
    grid: string[] | null;
    seats: Record<string, PublicSeat>;
};
export type FlagsPrivate = Pick<Seat, 'selection'>;

/** The host screen draws from this too, except for the flags it plays. */
export const getPublicState = (state: FlagsState): FlagsPublic => {
    const { stage, round, endsAt, tiebreakIds, result, isOver, grid, seats } = state;
    return {
        stage,
        round,
        endsAt,
        tiebreakIds,
        result,
        isOver,
        grid: stage === 'answering' || stage === 'reveal' ? grid : null,
        seats: Object.fromEntries(
            Object.entries(seats).map(([id, { points, tokens, lockedInAt }]) => [
                id,
                { points, tokens, hasLockedIn: lockedInAt !== null },
            ]),
        ),
    };
};

export const getPrivateState = (state: FlagsState, playerId: string): FlagsPrivate => ({
    selection: state.seats[playerId]?.selection ?? [],
});

export const getRoundTitle = ({ round, tiebreakIds }: Pick<FlagsState, 'round' | 'tiebreakIds'>, rounds: number) => {
    if (tiebreakIds.length > 0) return 'Tiebreaker';
    return round === rounds ? 'Final round' : `Round ${round}`;
};

const collect = (state: FlagsState, getValue: (seat: Seat) => number) =>
    Object.fromEntries(Object.entries(state.seats).map(([id, seat]) => [id, getValue(seat)]));
export const getScores = (state: FlagsState) => collect(state, getTotal);
export const getTokens = (state: FlagsState) => collect(state, (seat) => seat.tokens);
export const getTiebreaks = ({ tiebreakIds, result }: FlagsState): Tiebreak[] => {
    const winnerIds = (tiebreakIds.length > 0 && result?.winnerIds) || [];
    return [{ label: 'the tiebreaker', values: Object.fromEntries(winnerIds.map((id) => [id, 1])) }];
};
