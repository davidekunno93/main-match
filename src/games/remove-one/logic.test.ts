import { describe, expect, it } from 'vitest';
import {
    CARDS,
    COVERED_MS,
    createInitialState,
    getPrivateState,
    getPublicState,
    getScores,
    getTokens,
    PAIRS_MS,
    reduce,
    REVEAL_MS,
    type RemoveOneAction,
    type RemoveOneState,
} from './logic';

const makeContext = (rounds = 6, away: string[] = [], showHands = true) => ({
    players: ['a', 'b', 'c'].map((id) => ({
        id,
        name: id,
        maskId: 'owl' as const,
        deviceId: id,
        isConnected: !away.includes(id),
    })),
    settings: { rounds, showHands },
    now: 1000,
});
type Move = [senderId: string | null, action: RemoveOneAction];

const play = (state: RemoveOneState, moves: Move[], context = makeContext()) =>
    moves.reduce((current, [senderId, action]) => reduce(current, action, { ...context, senderId }), state);
const show = (id: string, ...cards: number[]): Move => [id, { type: 'showCards', cards }];
const playCard = (id: string, card: number): Move => [id, { type: 'playCard', card }];
const timeUp: Move = [null, { type: 'timeUp' }];
const skipAway: Move = [null, { type: 'skipAway' }];

const start = createInitialState(makeContext());
const finish = (id: string): Move => [id, { type: 'finishRound' }];
/** One full reveal, where each player shows two cards and plays the first. */
const playRound = (state: RemoveOneState, pairs: Record<string, [number, number]>, context = makeContext()) =>
    play(
        state,
        [
            ...Object.entries(pairs).map(([id, pair]) => show(id, ...pair)),
            timeUp,
            timeUp,
            ...Object.entries(pairs).map(([id, [card]]) => playCard(id, card)),
        ],
        context,
    );

it('walks through the stages, and only moves on once everyone has locked in', () => {
    const two = play(start, [show('a', 5, 2), show('b', 2, 6)]);
    expect(two.stage).toBe('showing');
    const covered = play(two, [show('c', 3, 7)]);
    expect(covered).toMatchObject({ stage: 'covered', endsAt: 1000 + COVERED_MS });
    // On the table, but still nobody's business.
    expect(getPublicState(covered).seats.c).toMatchObject({ pair: null, isReady: true });
    const pairs = play(covered, [timeUp]);
    expect(pairs).toMatchObject({ stage: 'pairs', endsAt: 1000 + PAIRS_MS });
    expect(pairs.seats.a?.pair).toEqual([2, 5]);
    const playing = play(pairs, [timeUp]);
    expect(playing).toMatchObject({ stage: 'playing', endsAt: null });
    expect(play(playing, [playCard('a', 2), playCard('b', 2)]).stage).toBe('playing');
    const reveal = play(playing, [playCard('a', 2), playCard('b', 2), playCard('c', 3)]);
    expect(reveal).toMatchObject({ stage: 'reveal', endsAt: 1000 + REVEAL_MS });
    expect(play(reveal, [timeUp])).toMatchObject({ stage: 'showing', round: 2, endsAt: null, winnerId: null });
});

describe('the reveal', () => {
    it('gives the lowest unique card its points and a token, which is worth one more', () => {
        const state = playRound(start, { a: [2, 5], b: [2, 6], c: [3, 7] });
        expect(state.winnerId).toBe('c');
        expect(getScores(state)).toEqual({ a: 0, b: 0, c: 4 });
        expect(getTokens(state)).toEqual({ a: 0, b: 0, c: 1 });
    });

    it('has no winner when every card is cancelled', () => {
        const state = playRound(start, { a: [2, 5], b: [2, 6], c: [2, 7] });
        expect(state.winnerId).toBeNull();
        expect(getScores(state)).toEqual({ a: 0, b: 0, c: 0 });
        expect(getTokens(state)).toEqual({ a: 0, b: 0, c: 0 });
    });

    it('uses up the played card and locks the other for one round, for everyone', () => {
        const first = playRound(start, { a: [2, 5], b: [2, 6], c: [3, 7] });
        expect(first.seats.a).toMatchObject({ hand: [1, 3, 4, 5, 6, 7, 8], locked: 5 });
        expect(first.seats.c).toMatchObject({ hand: [1, 2, 4, 5, 6, 7, 8], locked: 7 });
        const next = play(first, [timeUp]);
        expect(play(next, [show('a', 5, 6)])).toBe(next);
        expect(play(next, [show('a', 2, 6)])).toBe(next);
        const second = play(playRound(next, { a: [1, 3], b: [1, 3], c: [1, 4] }), [timeUp]);
        expect(second.seats.a?.locked).toBe(3);
        expect(play(second, [show('a', 5, 6)]).seats.a?.pair).toEqual([5, 6]);
    });
});

describe('after the reveal', () => {
    const reveal = playRound(start, { a: [2, 5], b: [2, 6], c: [3, 7] });

    it('starts the next round early once everyone is ready', () => {
        const two = play(reveal, [finish('a'), finish('b')]);
        expect(two.stage).toBe('reveal');
        expect(getPublicState(two).seats).toMatchObject({ a: { isReady: true }, c: { isReady: false } });
        expect(play(two, [finish('a')])).toBe(two);
        const next = play(two, [finish('c')]);
        expect(next).toMatchObject({ stage: 'showing', round: 2, seats: { a: { isDone: false } } });
        expect(play(next, [finish('a')])).toBe(next);
    });

    it('does not wait for players who have lost connection', () => {
        const next = play(reveal, [finish('a'), finish('b')], makeContext(6, ['c']));
        expect(next.round).toBe(2);
    });
});

it('ignores bad, repeated and badly timed choices', () => {
    const bad = [show('a', 1), show('a', 1, 2, 3), show('a', 4, 4), show('a', 0, 9), show('z', 1, 2), playCard('a', 1)];
    bad.push(['a', { type: 'showCards' } as unknown as RemoveOneAction]);
    bad.forEach((move) => expect(play(start, [move])).toBe(start));
    const shown = play(start, [show('a', 1, 2)]);
    expect(play(shown, [show('a', 3, 4)])).toBe(shown);

    const playing = play(start, [show('a', 1, 2), show('b', 1, 2), show('c', 1, 2), timeUp, timeUp]);
    expect(play(playing, [playCard('a', 3)])).toBe(playing);
    const played = play(playing, [playCard('a', 1)]);
    expect(play(played, [playCard('a', 2)])).toBe(played);
});

it('only lets the host move time along or skip players', () => {
    const pairs = play(start, [show('a', 1, 2), show('b', 1, 2), show('c', 1, 2)]);
    expect(play(pairs, [['a', { type: 'timeUp' }]])).toBe(pairs);
    const waiting = play(start, [show('a', 1, 2), show('b', 1, 2)]);
    expect(play(waiting, [['a', { type: 'skipAway' }]], makeContext(6, ['c']))).toBe(waiting);
    expect(play(waiting, [timeUp])).toBe(waiting);
});

/** Always shows the two lowest cards allowed, and plays the lower one. */
const playToRound = (round: number, rounds: number) => {
    let state = createInitialState(makeContext(rounds));
    while (state.round < round) {
        const pairs = Object.fromEntries(
            Object.entries(state.seats).map(([id, seat]) => {
                const [low, high] = seat.hand.filter((card) => card !== seat.locked);
                return [id, [low!, high!] as [number, number]];
            }),
        );
        state = play(playRound(state, pairs, makeContext(rounds)), [timeUp], makeContext(rounds));
        if (state.isOver) break;
    }
    return state;
};

describe('the number of rounds', () => {
    it('leaves three cards, one of them locked, for the last round of a hand', () => {
        const { seats } = playToRound(6, 6);
        expect(seats.a?.hand).toHaveLength(3);
        expect(seats.a?.hand).toContain(seats.a?.locked);
    });

    it.each([6, 12, 18])('ends after %i rounds', (rounds) => {
        const last = playToRound(rounds, rounds);
        expect(last).toMatchObject({ round: rounds, isOver: false });
        expect(playToRound(rounds + 1, rounds)).toMatchObject({ round: rounds, isOver: true });
    });

    it('deals a new hand every 6 rounds and keeps the score', () => {
        const before = playRound(playToRound(6, 12), { a: [7, 8], b: [7, 8], c: [8, 7] }, makeContext(12));
        // Whatever was playable, points and tokens must carry over the new deal.
        const seventh = playToRound(7, 12);
        expect(seventh.round).toBe(7);
        Object.values(seventh.seats).forEach((seat) => expect(seat).toMatchObject({ hand: CARDS, locked: null }));
        const scored = {
            ...before,
            stage: 'reveal' as const,
            seats: { a: { ...before.seats.a!, points: 9, tokens: 2 } },
        };
        expect(play(scored, [timeUp], makeContext(12)).seats.a).toMatchObject({ hand: CARDS, points: 9, tokens: 2 });
    });
});

describe('players who drop out', () => {
    const context = makeContext(6, ['c']);

    it('are skipped on the host’s word, sit the round out and keep their cards', () => {
        const waiting = play(start, [show('a', 1, 2), show('b', 3, 4)], context);
        expect(waiting.stage).toBe('showing');
        const playing = play(waiting, [skipAway, timeUp, timeUp], context);
        expect(playing.stage).toBe('playing');
        // Back too late to show a pair, so nobody waits for them either.
        expect(getPublicState(playing).seats.c?.isSittingOut).toBe(true);
        const reveal = play(playing, [playCard('a', 1), playCard('b', 3)]);
        expect(reveal).toMatchObject({ stage: 'reveal', winnerId: 'a' });
        expect(reveal.seats.c).toMatchObject({ hand: CARDS, locked: null, points: 0 });
        expect(play(reveal, [timeUp, show('c', 1, 2)]).seats.c?.pair).toEqual([1, 2]);
    });

    it('can be skipped after showing a pair', () => {
        const playing = play(start, [show('a', 1, 2), show('b', 3, 4), show('c', 1, 5), timeUp, timeUp]);
        const reveal = play(playing, [playCard('a', 1), playCard('b', 3), skipAway], context);
        expect(reveal).toMatchObject({ stage: 'reveal', winnerId: 'a' });
        expect(reveal.seats.c).toMatchObject({ hand: CARDS, locked: null });
    });

    it('never rushes connected players, or plays a round with nobody in it', () => {
        const waiting = play(start, [show('a', 1, 2)], context);
        expect(play(waiting, [skipAway], context)).toBe(waiting);
        const everyoneAway = makeContext(6, ['a', 'b', 'c']);
        expect(play(start, [skipAway], everyoneAway)).toBe(start);
    });
});

it('keeps choices secret until they are revealed', () => {
    const shown = play(start, [show('a', 1, 4)]);
    expect(getPublicState(shown).seats.a).toMatchObject({ pair: null, isReady: true });
    expect(getPrivateState(shown, 'a').pair).toEqual([1, 4]);
    expect(getPrivateState(shown, 'b').pair).toBeNull();

    const playing = play(shown, [show('b', 2, 3), show('c', 2, 3), timeUp, timeUp, playCard('a', 4)]);
    expect(getPublicState(playing).seats.a).toMatchObject({ pair: [1, 4], played: null, isReady: true });
    // The hand must not give it away either.
    expect(getPublicState(playing).seats.a?.hand).toEqual(CARDS);
    expect(getPrivateState(playing, 'a').played).toBe(4);
    expect(getPublicState(play(playing, [playCard('b', 2), playCard('c', 3)])).seats.a?.played).toBe(4);
});

it('shares nobody’s hand when the settings hide it, except with its owner', () => {
    const context = makeContext(6, [], false);
    const state = playRound(createInitialState(context), { a: [2, 5], b: [2, 6], c: [3, 7] }, context);
    expect(getPublicState(state).seats.a).toMatchObject({ hand: null, locked: null, played: 2 });
    expect(getPrivateState(state, 'a')).toMatchObject({ hand: [1, 3, 4, 5, 6, 7, 8], locked: 5 });
});
