import type { SettingsSchema, SettingsValues } from '../settings';
import type { GameActionContext, GameContext } from '../types';

export const CARDS = [1, 2, 3, 4, 5, 6, 7, 8];
/** Each round uses up one card, so a hand lasts this long. Then everyone is dealt a new one. */
export const ROUNDS_PER_HAND = 6;
/** What a victory token adds to its owner's points. */
export const TOKEN_POINTS = 1;
/** Lets the last pair land on the table before they all turn over. */
export const COVERED_MS = 1000;
export const PAIRS_MS = 3000;
/** The cards turn over for 1.5 seconds, then the TV counts down from 8. Players can move on sooner by all saying they are ready. */
export const REVEAL_MS = 9500;

export const settings = {
    rounds: {
        type: 'number',
        label: 'Rounds',
        help: `Everyone gets a new hand every ${ROUNDS_PER_HAND} rounds.`,
        default: ROUNDS_PER_HAND,
        min: ROUNDS_PER_HAND,
        max: ROUNDS_PER_HAND * 3,
        step: ROUNDS_PER_HAND,
    },
    showHands: {
        type: 'toggle',
        label: "Show everyone's cards",
        help: 'The TV shows the numbers each player has left.',
        default: true,
    },
} satisfies SettingsSchema;

export type RemoveOneSettings = SettingsValues<typeof settings>;

/**
 * showing: everyone picks two cards in secret. covered: all pairs are on the table, face down. pairs: they are face up.
 * playing: everyone secretly plays one of their two. reveal: the lowest card nobody else played wins.
 */
export type Stage = 'showing' | 'covered' | 'pairs' | 'playing' | 'reveal';

export type Seat = {
    /** Cards not used up yet, the locked one included. */
    hand: number[];
    /** Shown last round but not played, so it can't be shown this round. */
    locked: number | null;
    /** This round's two cards, lowest first. null until locked in, or if the player missed the round. */
    pair: number[] | null;
    played: number | null;
    /** Has seen enough of this round's result. */
    isDone: boolean;
    /** Everything scored so far, with the tokens' worth already in it. */
    points: number;
    tokens: number;
};

export type RemoveOneState = {
    stage: Stage;
    round: number;
    /** When the stage moves on by itself. null while waiting for players. */
    endsAt: number | null;
    /** Set in the reveal. null if no card was unique. */
    winnerId: string | null;
    isOver: boolean;
    /** Whether players may see each other's cards. */
    showHands: boolean;
    seats: Record<string, Seat>;
};

export type RemoveOneAction =
    | { type: 'showCards'; cards: number[] }
    | { type: 'playCard'; card: number }
    /** Done with the result, ready for the next round. */
    | { type: 'finishRound' }
    /** From the host: a timed stage has run out. */
    | { type: 'timeUp' }
    /** From the host: stop waiting for players who have lost connection. */
    | { type: 'skipAway' };

type Context = GameContext<RemoveOneSettings>;

export const createInitialState = ({ players, settings }: Context): RemoveOneState => ({
    stage: 'showing',
    round: 1,
    endsAt: null,
    winnerId: null,
    isOver: false,
    showHands: settings.showHands,
    seats: Object.fromEntries(
        players.map((player) => [
            player.id,
            { hand: CARDS, locked: null, pair: null, played: null, isDone: false, points: 0, tokens: 0 },
        ]),
    ),
});

type Waiting = Pick<RemoveOneState, 'stage'> & { seats: Record<string, { isReady: boolean; isSittingOut: boolean }> };

/** Whether the round still needs something from this player. */
export const isWaitingFor = ({ stage, seats }: Waiting, playerId: string) => {
    const seat = seats[playerId];
    if (!seat || (stage !== 'showing' && stage !== 'playing')) return false;
    return !seat.isReady && !seat.isSittingOut;
};

const isReady = ({ stage }: RemoveOneState, seat: Seat) => {
    if (stage === 'reveal') return seat.isDone;
    return (stage === 'showing' || stage === 'covered' ? seat.pair : seat.played) !== null;
};
/** Missed the first half of the round, so there is nothing to play. */
const isSittingOut = ({ stage }: RemoveOneState, seat: Seat) => stage !== 'showing' && seat.pair === null;

const mapSeats = (state: RemoveOneState, update: (seat: Seat, id: string) => Seat) =>
    Object.fromEntries(Object.entries(state.seats).map(([id, seat]) => [id, update(seat, id)]));

/** Cards that two or more players played. They cancel out. */
export const getCancelledCards = (seats: Record<string, { played: number | null }>) => {
    const played = Object.values(seats).flatMap((seat) => seat.played ?? []);
    return played.filter((card, i) => played.indexOf(card) !== i);
};

const revealRound = (state: RemoveOneState, now: number): RemoveOneState => {
    const cancelled = getCancelledCards(state.seats);
    const [winner] = Object.entries(state.seats)
        .flatMap(([id, { played }]) => (played !== null && !cancelled.includes(played) ? [{ id, card: played }] : []))
        .sort((a, b) => a.card - b.card);

    const seats = mapSeats(state, (seat, id) => ({
        ...seat,
        hand: seat.hand.filter((card) => card !== seat.played),
        // Someone who dropped out after showing a pair played nothing, so nothing is locked either.
        locked: seat.played === null ? null : (seat.pair?.find((card) => card !== seat.played) ?? null),
        points: seat.points + (winner?.id === id ? winner.card + TOKEN_POINTS : 0),
        tokens: seat.tokens + (winner?.id === id ? 1 : 0),
    }));
    return { ...state, stage: 'reveal', endsAt: now + REVEAL_MS, winnerId: winner?.id ?? null, seats };
};

const endRound = (state: RemoveOneState, rounds: number): RemoveOneState => {
    if (state.round >= rounds) return { ...state, endsAt: null, isOver: true };
    const isNewHand = state.round % ROUNDS_PER_HAND === 0;
    return {
        ...state,
        stage: 'showing',
        round: state.round + 1,
        endsAt: null,
        winnerId: null,
        seats: mapSeats(state, (seat) => ({
            ...seat,
            pair: null,
            played: null,
            isDone: false,
            ...(isNewHand && { hand: CARDS, locked: null }),
        })),
    };
};

/** Moves on once nobody in waitFor still has something to do. */
const moveOnIfReady = (state: RemoveOneState, waitFor: string[], now: number): RemoveOneState => {
    const seats = Object.values(state.seats);
    const isWaiting = waitFor.some((id) => {
        const seat = state.seats[id];
        return seat && !isReady(state, seat) && !isSittingOut(state, seat);
    });
    // With nobody ready there is no round to show, so keep waiting for someone to come back.
    if (isWaiting || !seats.some((seat) => isReady(state, seat))) return state;
    return state.stage === 'showing'
        ? { ...state, stage: 'covered', endsAt: now + COVERED_MS }
        : revealRound(state, now);
};

export const reduce = (
    state: RemoveOneState,
    action: RemoveOneAction,
    { senderId, now, players, settings }: GameActionContext<RemoveOneSettings>,
): RemoveOneState => {
    const { stage, seats } = state;
    if (state.isOver) return state;

    if (senderId === null) {
        if (action.type === 'timeUp') {
            if (stage === 'covered') return { ...state, stage: 'pairs', endsAt: now + PAIRS_MS };
            if (stage === 'pairs') return { ...state, stage: 'playing', endsAt: null };
            return stage === 'reveal' ? endRound(state, settings.rounds) : state;
        }
        if (action.type === 'skipAway' && (stage === 'showing' || stage === 'playing')) {
            const connected = players.filter((player) => player.isConnected).map((player) => player.id);
            return moveOnIfReady(state, connected, now);
        }
        return state;
    }

    const seat = seats[senderId];
    if (!seat) return state;
    const update = (change: Partial<Seat>) =>
        moveOnIfReady({ ...state, seats: { ...seats, [senderId]: { ...seat, ...change } } }, Object.keys(seats), now);

    if (action.type === 'showCards' && stage === 'showing' && seat.pair === null) {
        const { cards } = action;
        const isValid =
            Array.isArray(cards) &&
            cards.length === 2 &&
            cards[0] !== cards[1] &&
            cards.every((card) => seat.hand.includes(card) && card !== seat.locked);
        return isValid ? update({ pair: [...cards].sort((a, b) => a - b) }) : state;
    }
    if (action.type === 'playCard' && stage === 'playing' && seat.played === null) {
        return seat.pair?.includes(action.card) ? update({ played: action.card }) : state;
    }
    if (action.type === 'finishRound' && stage === 'reveal' && !seat.isDone) {
        const next = { ...state, seats: { ...seats, [senderId]: { ...seat, isDone: true } } };
        // Nobody waits for a player who has lost connection. If the last one to answer drops out, endsAt still applies.
        const isEveryoneDone = players.every((player) => !player.isConnected || next.seats[player.id]?.isDone);
        return isEveryoneDone ? endRound(next, settings.rounds) : next;
    }
    return state;
};

export type PublicSeat = Pick<Seat, 'pair' | 'played' | 'points' | 'tokens'> & {
    /** null when the settings hide it. */
    hand: number[] | null;
    locked: number | null;
    /** Done with this stage. */
    isReady: boolean;
    isSittingOut: boolean;
};
export type RemoveOnePublic = Omit<RemoveOneState, 'seats' | 'showHands'> & { seats: Record<string, PublicSeat> };
export type RemoveOnePrivate = Pick<Seat, 'hand' | 'locked' | 'pair' | 'played'>;

/** The host screen draws from this too, so it can't show a secret by mistake. */
export const getPublicState = (state: RemoveOneState): RemoveOnePublic => {
    const { stage, round, endsAt, winnerId, isOver, showHands, seats } = state;
    return {
        stage,
        round,
        endsAt,
        winnerId,
        isOver,
        seats: Object.fromEntries(
            Object.entries(seats).map(([id, seat]) => [
                id,
                {
                    hand: showHands ? seat.hand : null,
                    locked: showHands ? seat.locked : null,
                    points: seat.points,
                    tokens: seat.tokens,
                    pair: stage === 'showing' || stage === 'covered' ? null : seat.pair,
                    played: stage === 'reveal' ? seat.played : null,
                    isReady: isReady(state, seat),
                    isSittingOut: isSittingOut(state, seat),
                },
            ]),
        ),
    };
};

export const getPrivateState = (state: RemoveOneState, playerId: string): RemoveOnePrivate => ({
    hand: state.seats[playerId]?.hand ?? [],
    locked: state.seats[playerId]?.locked ?? null,
    pair: state.seats[playerId]?.pair ?? null,
    played: state.seats[playerId]?.played ?? null,
});

const collect = (state: RemoveOneState, key: 'points' | 'tokens') =>
    Object.fromEntries(Object.entries(state.seats).map(([id, seat]) => [id, seat[key]]));
export const getScores = (state: RemoveOneState) => collect(state, 'points');
export const getTokens = (state: RemoveOneState) => collect(state, 'tokens');
