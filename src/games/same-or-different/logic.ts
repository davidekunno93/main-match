import type { SettingsSchema, SettingsValues } from '../settings';
import type { GameActionContext, GameContext, Tiebreak } from '../types';
import { createBoard, findAllTriplets, isSameTriplet, isTriplet, type Tile, type Triplet } from './tiles';

export const CONFIG = {
    ROUND_TIME_LIMIT_MS: 120_000,
    INTRO_MS: 3000,
    REVEAL_MS: 10_000,
    CORRECT_TRIPLET_POINTS: 1,
    WRONG_TRIPLET_POINTS: -1,
    CORRECT_COMPLETE_POINTS: 3,
    WRONG_COMPLETE_POINTS: -1,
    WRONG_ANSWER_LOCKOUT_MS: 3000,
    TOKEN_POINT_VALUE: 1,
    MIN_TRIPLETS: 2,
    MAX_TRIPLETS: 6,
    /** After the last round the TV adds tokens to points, one at a time. */
    TALLY_LEAD_MS: 1500,
    TALLY_STEP_MS: 500,
    TALLY_HOLD_MS: 2500,
} as const;

export const settings = {
    rounds: { type: 'number', label: 'Rounds', default: 5, min: 3, max: 10, step: 1 },
    showLetters: {
        type: 'toggle',
        label: 'Color letters',
        help: 'Marks each shape R, Y or B, for anyone who finds the colors hard to tell apart.',
        default: false,
    },
} satisfies SettingsSchema;

export type SameOrDifferentSettings = SettingsValues<typeof settings>;

/**
 * intro: a short countdown. hunting: everyone races to find triplets. reveal: what was missed, and who wins the round.
 * tally: after the last round, tokens are added to points.
 */
export type Stage = 'intro' | 'hunting' | 'reveal' | 'tally';

/** What happened to a player's own latest answer. The id tells two of the same kind apart. */
export type Feedback =
    | { id: number; type: 'found'; positions: Triplet }
    | { id: number; type: 'taken'; positions: Triplet; finderId: string }
    | { id: number; type: 'wrong'; positions: Triplet }
    | { id: number; type: 'wrongComplete' };

export type Seat = {
    /** Running points, without tokens. Can go below zero. */
    points: number;
    tokens: number;
    /** Over the whole match, to break ties. */
    tripletsFound: number;
    /** Points gained or lost this round. */
    roundPoints: number;
    /** Wrong triplets and wrong Completes this round. */
    mistakes: number;
    /** Set after a wrong answer, until the host lets them back in. */
    lockedUntil: number | null;
    feedback: Feedback | null;
};

export type FoundTriplet = { positions: Triplet; finderId: string };

export type LastEvent =
    | { id: number; type: 'found' | 'wrong'; playerId: string; positions: Triplet; at: number }
    | { id: number; type: 'wrongComplete'; playerId: string; at: number };

export type RoundResult = {
    /** Who called Complete. null if time ran out. */
    completeCallerId: string | null;
    /** null if nobody found a triplet. */
    tokenWinnerId: string | null;
    /** The token winner also called Complete, for a second token. */
    isCleanSweep: boolean;
    missedTriplets: Triplet[];
};

export type SameOrDifferentState = {
    stage: Stage;
    round: number;
    /** When the stage moves on by itself. */
    endsAt: number;
    /** Dealt only as the hunt starts, so there is nothing to peek at before that. */
    board: Tile[] | null;
    /** This round's, in the order they were found. */
    found: FoundTriplet[];
    /** After a wrong Complete, nobody can call it until another triplet is found. */
    isCompleteBlocked: boolean;
    lastEvent: LastEvent | null;
    result: RoundResult | null;
    /** Numbers the answers, across the match. */
    answerCount: number;
    isOver: boolean;
    seats: Record<string, Seat>;
};

export type SameOrDifferentAction =
    /** Answers name their round, so one that arrives late can't count in the next. */
    | { type: 'submitTriplet'; round: number; positions: number[] }
    | { type: 'callComplete'; round: number }
    /** From the host. Names the deadline that ran out, so a late timer can't end the next stage. */
    | { type: 'timeUp'; endsAt: number }
    | { type: 'unlock'; playerId: string; lockedUntil: number };

export const createInitialState = ({ players, now }: GameContext<SameOrDifferentSettings>): SameOrDifferentState => ({
    stage: 'intro',
    round: 1,
    endsAt: now + CONFIG.INTRO_MS,
    board: null,
    found: [],
    isCompleteBlocked: false,
    lastEvent: null,
    result: null,
    answerCount: 0,
    isOver: false,
    seats: Object.fromEntries(
        players.map((player) => [
            player.id,
            {
                points: 0,
                tokens: 0,
                tripletsFound: 0,
                roundPoints: 0,
                mistakes: 0,
                lockedUntil: null,
                feedback: null,
            },
        ]),
    ),
});

const mapSeats = (state: SameOrDifferentState, update: (seat: Seat, id: string) => Seat) =>
    Object.fromEntries(Object.entries(state.seats).map(([id, seat]) => [id, update(seat, id)]));

const getMissedTriplets = ({ board, found }: SameOrDifferentState) =>
    findAllTriplets(board ?? []).filter((triplet) => !found.some((entry) => isSameTriplet(entry.positions, triplet)));

/** Most triplets, then fewest mistakes, then whoever got to that number first. */
const getTokenWinnerId = ({ found, seats }: SameOrDifferentState) => {
    const finderIds = found.map((entry) => entry.finderId);
    const countOf = (id: string) => finderIds.filter((finderId) => finderId === id).length;
    const [winnerId] = [...new Set(finderIds)].sort(
        (a, b) =>
            countOf(b) - countOf(a) ||
            (seats[a]?.mistakes ?? 0) - (seats[b]?.mistakes ?? 0) ||
            finderIds.lastIndexOf(a) - finderIds.lastIndexOf(b),
    );
    return winnerId ?? null;
};

const startHunt = (state: SameOrDifferentState, board: Tile[], now: number): SameOrDifferentState => ({
    ...state,
    stage: 'hunting',
    endsAt: now + CONFIG.ROUND_TIME_LIMIT_MS,
    board,
});

const revealRound = (
    state: SameOrDifferentState,
    completeCallerId: string | null,
    now: number,
): SameOrDifferentState => {
    const tokenWinnerId = getTokenWinnerId(state);
    const isCleanSweep = tokenWinnerId !== null && tokenWinnerId === completeCallerId;
    return {
        ...state,
        stage: 'reveal',
        endsAt: now + CONFIG.REVEAL_MS,
        result: { completeCallerId, tokenWinnerId, isCleanSweep, missedTriplets: getMissedTriplets(state) },
        seats: mapSeats(state, (seat, id) => ({
            ...seat,
            tokens: seat.tokens + (id === tokenWinnerId ? getTokensWon({ isCleanSweep }) : 0),
            lockedUntil: null,
        })),
    };
};

export const getTokensWon = ({ isCleanSweep }: Pick<RoundResult, 'isCleanSweep'>) => (isCleanSweep ? 2 : 1);

const endRound = (state: SameOrDifferentState, rounds: number, now: number): SameOrDifferentState => {
    if (state.round >= rounds) {
        const mostTokens = Math.max(...Object.values(state.seats).map((seat) => seat.tokens));
        if (mostTokens === 0) return { ...state, isOver: true };
        const tallyMs = CONFIG.TALLY_LEAD_MS + mostTokens * CONFIG.TALLY_STEP_MS + CONFIG.TALLY_HOLD_MS;
        return { ...state, stage: 'tally', endsAt: now + tallyMs };
    }
    return {
        ...state,
        stage: 'intro',
        round: state.round + 1,
        endsAt: now + CONFIG.INTRO_MS,
        board: null,
        found: [],
        isCompleteBlocked: false,
        lastEvent: null,
        result: null,
        seats: mapSeats(state, (seat) => ({ ...seat, roundPoints: 0, mistakes: 0, lockedUntil: null, feedback: null })),
    };
};

/** null unless it is three different positions on the board. */
const parseTriplet = (positions: unknown): Triplet | null => {
    if (!Array.isArray(positions) || positions.length !== 3 || new Set(positions).size !== 3) return null;
    if (!positions.every((position) => Number.isInteger(position) && position >= 1 && position <= 9)) return null;
    const [a, b, c] = [...positions].sort((x: number, y: number) => x - y) as Triplet;
    return [a, b, c];
};

export const reduce = (
    state: SameOrDifferentState,
    action: SameOrDifferentAction,
    { senderId, now, settings }: GameActionContext<SameOrDifferentSettings>,
): SameOrDifferentState => {
    const { stage, seats, board } = state;
    if (state.isOver) return state;

    if (senderId === null) {
        if (action.type === 'timeUp' && action.endsAt === state.endsAt) {
            switch (stage) {
                case 'intro':
                    return startHunt(state, createBoard(CONFIG.MIN_TRIPLETS, CONFIG.MAX_TRIPLETS), now);
                case 'hunting':
                    return revealRound(state, null, now);
                case 'reveal':
                    return endRound(state, settings.rounds, now);
                case 'tally':
                    return { ...state, isOver: true };
            }
        }
        if (action.type === 'unlock') {
            const seat = seats[action.playerId];
            if (!seat || seat.lockedUntil === null || seat.lockedUntil !== action.lockedUntil) return state;
            return { ...state, seats: { ...seats, [action.playerId]: { ...seat, lockedUntil: null } } };
        }
        return state;
    }

    const seat = seats[senderId];
    if (action.type !== 'submitTriplet' && action.type !== 'callComplete') return state;
    if (!seat || !board || stage !== 'hunting' || action.round !== state.round) return state;
    if (seat.lockedUntil !== null && now < seat.lockedUntil) return state;

    const id = state.answerCount + 1;
    const answered = (points: number, change: Partial<Seat>): SameOrDifferentState => ({
        ...state,
        answerCount: id,
        seats: {
            ...seats,
            [senderId]: {
                ...seat,
                points: seat.points + points,
                roundPoints: seat.roundPoints + points,
                lockedUntil: null,
                ...change,
            },
        },
    });
    const mistake = { mistakes: seat.mistakes + 1, lockedUntil: now + CONFIG.WRONG_ANSWER_LOCKOUT_MS };

    if (action.type === 'callComplete') {
        if (state.isCompleteBlocked) return state;
        if (getMissedTriplets(state).length === 0) {
            return revealRound(answered(CONFIG.CORRECT_COMPLETE_POINTS, { feedback: null }), senderId, now);
        }
        return {
            ...answered(CONFIG.WRONG_COMPLETE_POINTS, { ...mistake, feedback: { id, type: 'wrongComplete' } }),
            isCompleteBlocked: true,
            lastEvent: { id, type: 'wrongComplete', playerId: senderId, at: now },
        };
    }

    const positions = parseTriplet(action.positions);
    if (!positions) return state;
    const earlier = state.found.find((entry) => isSameTriplet(entry.positions, positions));
    if (earlier) return answered(0, { feedback: { id, type: 'taken', positions, finderId: earlier.finderId } });

    const [a, b, c] = positions.map((position) => board[position - 1]!) as [Tile, Tile, Tile];
    if (!isTriplet(a, b, c)) {
        return {
            ...answered(CONFIG.WRONG_TRIPLET_POINTS, { ...mistake, feedback: { id, type: 'wrong', positions } }),
            lastEvent: { id, type: 'wrong', playerId: senderId, positions, at: now },
        };
    }
    return {
        ...answered(CONFIG.CORRECT_TRIPLET_POINTS, {
            tripletsFound: seat.tripletsFound + 1,
            feedback: { id, type: 'found', positions },
        }),
        found: [...state.found, { positions, finderId: senderId }],
        isCompleteBlocked: false,
        lastEvent: { id, type: 'found', playerId: senderId, positions, at: now },
    };
};

/** When each part of the reveal starts, in ms after the round ends. Phones use it too, so they don't get ahead of the TV. */
export const getRevealBeats = (missedCount: number) => {
    const missedAt = 2000;
    const missedStepMs = missedCount === 0 ? 1500 : Math.min(1500, 4500 / missedCount);
    return { missedAt, missedStepMs, tokenAt: missedAt + missedStepMs * Math.max(1, missedCount) };
};

export type PublicSeat = Pick<Seat, 'points' | 'tokens' | 'roundPoints' | 'lockedUntil'>;
export type SameOrDifferentPublic = Omit<SameOrDifferentState, 'answerCount' | 'seats'> & {
    seats: Record<string, PublicSeat>;
};
export type SameOrDifferentPrivate = Pick<Seat, 'feedback'>;

/** The host screen draws from this too. How many triplets are left must never be in here during the hunt. */
export const getPublicState = (state: SameOrDifferentState): SameOrDifferentPublic => {
    const { stage, round, endsAt, board, found, isCompleteBlocked, lastEvent, result, isOver, seats } = state;
    return {
        stage,
        round,
        endsAt,
        board,
        found,
        isCompleteBlocked,
        lastEvent,
        result,
        isOver,
        seats: Object.fromEntries(
            Object.entries(seats).map(([id, { points, tokens, roundPoints, lockedUntil }]) => [
                id,
                { points, tokens, roundPoints, lockedUntil },
            ]),
        ),
    };
};

export const getPrivateState = (state: SameOrDifferentState, playerId: string): SameOrDifferentPrivate => ({
    feedback: state.seats[playerId]?.feedback ?? null,
});

const collect = (state: SameOrDifferentState, getValue: (seat: Seat) => number) =>
    Object.fromEntries(Object.entries(state.seats).map(([id, seat]) => [id, getValue(seat)]));

export const getTotal = ({ points, tokens }: Pick<Seat, 'points' | 'tokens'>) =>
    points + tokens * CONFIG.TOKEN_POINT_VALUE;
export const getScores = (state: SameOrDifferentState) => collect(state, getTotal);
export const getTokens = (state: SameOrDifferentState) => collect(state, (seat) => seat.tokens);
export const getTiebreaks = (state: SameOrDifferentState): Tiebreak[] => [
    { label: 'victory tokens', values: getTokens(state) },
    { label: 'triplets found', values: collect(state, (seat) => seat.tripletsFound) },
];
