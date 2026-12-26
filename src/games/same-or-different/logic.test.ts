import { describe, expect, it } from 'vitest';
import {
    CONFIG,
    createInitialState,
    getPrivateState,
    getPublicState,
    getRevealBeats,
    getScores,
    getTiebreaks,
    getTokens,
    reduce,
    type SameOrDifferentAction,
    type SameOrDifferentState,
} from './logic';
import { createBoard, DECK, explainMistake, findAllTriplets, type Tile, type Triplet, type Value } from './tiles';

const [TRIANGLE, CIRCLE, SQUARE]: Value[] = [0, 1, 2];
const [RED, YELLOW, BLUE]: Value[] = [0, 1, 2];
const [BLACK, WHITE, GRAY]: Value[] = [0, 1, 2];
const tile = (color?: Value, shape?: Value, background?: Value) => ({ color, shape, background }) as Tile;

/** The example round from the rules. */
const BOARD = [
    tile(BLUE, TRIANGLE, WHITE),
    tile(RED, CIRCLE, BLACK),
    tile(BLUE, CIRCLE, WHITE),
    tile(YELLOW, SQUARE, GRAY),
    tile(RED, SQUARE, GRAY),
    tile(BLUE, SQUARE, GRAY),
    tile(YELLOW, CIRCLE, WHITE),
    tile(YELLOW, TRIANGLE, BLACK),
    tile(YELLOW, SQUARE, BLACK),
];
const TRIPLETS: Triplet[] = [
    [1, 2, 4],
    [3, 5, 8],
    [4, 5, 6],
    [4, 7, 8],
];

const makeContext = (now = 1000, rounds = 5) => ({
    players: ['ana', 'ben', 'cal'].map((id) => ({
        id,
        name: id,
        maskId: 'owl' as const,
        deviceId: id,
        isConnected: true,
    })),
    settings: { rounds, showLetters: false },
    now,
});
type Move = [senderId: string | null, action: SameOrDifferentAction, now?: number];

const play = (state: SameOrDifferentState, moves: Move[], rounds = 5) =>
    moves.reduce(
        (current, [senderId, action, now]) => reduce(current, action, { ...makeContext(now, rounds), senderId }),
        state,
    );
const submit = (id: string, positions: number[], now?: number, round = 1): Move => [
    id,
    { type: 'submitTriplet', round, positions },
    now,
];
const complete = (id: string, now?: number, round = 1): Move => [id, { type: 'callComplete', round }, now];
const timeUp = (state: SameOrDifferentState, rounds?: number) =>
    play(state, [[null, { type: 'timeUp', endsAt: state.endsAt }, state.endsAt]], rounds);

const intro = createInitialState(makeContext());
const hunt: SameOrDifferentState = { ...timeUp(intro), board: BOARD };
const findAll = (id: string) => TRIPLETS.map((triplet) => submit(id, triplet));

describe('tiles', () => {
    it('finds exactly the four triplets in the example', () => {
        expect(findAllTriplets(BOARD)).toEqual(TRIPLETS);
    });

    it('explains what is wrong with a set of three', () => {
        expect(explainMistake([BOARD[6]!, BOARD[7]!, BOARD[8]!])).toEqual(['Background: two black, one white']);
        expect(explainMistake([BOARD[0]!, BOARD[1]!, BOARD[2]!])).toEqual([
            'Shape: two circles, one triangle',
            'Color: two blue, one red',
            'Background: two white, one black',
        ]);
        expect(explainMistake([BOARD[3]!, BOARD[4]!, BOARD[5]!])).toEqual([]);
    });

    it('has 27 tiles and 117 triplets in the deck', () => {
        expect(new Set(DECK.map((entry) => JSON.stringify(entry))).size).toBe(27);
        expect(findAllTriplets(DECK)).toHaveLength(117);
    });

    it('always deals nine different tiles with 2 to 6 triplets', () => {
        for (let i = 0; i < 1000; i++) {
            const board = createBoard(CONFIG.MIN_TRIPLETS, CONFIG.MAX_TRIPLETS);
            expect(new Set(board.map((entry) => JSON.stringify(entry))).size).toBe(9);
            const count = findAllTriplets(board).length;
            expect(count).toBeGreaterThanOrEqual(2);
            expect(count).toBeLessThanOrEqual(6);
        }
    });
});

it('plays the example round to the example result', () => {
    const state = play(hunt, [
        submit('ana', [4, 5, 6], 2000),
        submit('ben', [7, 8, 9], 3000),
        submit('ben', [4, 7, 8], 6000),
        submit('ana', [1, 2, 4], 7000),
        complete('cal', 8000),
        submit('ben', [3, 5, 8], 9000),
        complete('ana', 10_000),
    ]);
    expect(state).toMatchObject({
        stage: 'reveal',
        endsAt: 10_000 + CONFIG.REVEAL_MS,
        result: { completeCallerId: 'ana', tokenWinnerId: 'ana', isCleanSweep: true, missedTriplets: [] },
        seats: {
            ana: { points: 5, tokens: 2, roundPoints: 5 },
            ben: { points: 1, tokens: 0 },
            cal: { points: -1, tokens: 0 },
        },
    });
    expect(getScores(state)).toEqual({ ana: 7, ben: 1, cal: -1 });
});

describe('submitting a triplet', () => {
    it('scores only for the first to find it, in any order, and tells the second who did', () => {
        const state = play(hunt, [submit('ana', [4, 5, 6]), submit('ben', [6, 4, 5])]);
        expect(state.found).toEqual([{ positions: [4, 5, 6], finderId: 'ana' }]);
        expect(state.seats.ben).toMatchObject({ points: 0, mistakes: 0, lockedUntil: null });
        expect(getPrivateState(state, 'ben').feedback).toMatchObject({ type: 'taken', finderId: 'ana' });
        // The rest of the room isn't told.
        expect(state.lastEvent).toMatchObject({ type: 'found', playerId: 'ana' });
    });

    it('costs a point and three seconds when it is wrong', () => {
        const wrong = play(hunt, [submit('ben', [7, 8, 9], 2000)]);
        expect(wrong.seats.ben).toMatchObject({ points: -1, mistakes: 1, lockedUntil: 5000 });
        expect(play(wrong, [submit('ben', [4, 5, 6], 4999)])).toBe(wrong);
        expect(play(wrong, [complete('ben', 4999)])).toBe(wrong);
        expect(play(wrong, [submit('ana', [4, 5, 6], 2001)]).seats.ana?.points).toBe(1);
        expect(play(wrong, [submit('ben', [4, 5, 6], 5000)]).seats.ben).toMatchObject({ points: 0, lockedUntil: null });
    });

    it('is ignored when it makes no sense', () => {
        const bad = [[4, 4, 5], [0, 1, 2], [1, 2], [8, 9, 10], [1.5, 2, 3], ['4', 5, 6], undefined, 'abc'];
        bad.forEach((positions) => expect(play(hunt, [submit('ana', positions as number[])])).toBe(hunt));
        expect(play(hunt, [submit('zoe', [4, 5, 6])])).toBe(hunt);
        expect(play(intro, [submit('ana', [4, 5, 6])])).toBe(intro);
    });

    it('does not end the round, even with the last one', () => {
        const state = play(hunt, findAll('ana'));
        expect(state).toMatchObject({ stage: 'hunting', result: null, endsAt: hunt.endsAt });
    });
});

describe('calling Complete', () => {
    it('blocks it for everyone after a wrong call, until another triplet is found', () => {
        const wrong = play(hunt, [complete('cal', 2000)]);
        expect(wrong).toMatchObject({ isCompleteBlocked: true, seats: { cal: { points: -1, lockedUntil: 5000 } } });
        expect(play(wrong, [complete('ana', 2001)])).toBe(wrong);
        const taken = play(play(hunt, [submit('ana', [4, 5, 6]), complete('cal')]), [submit('ben', [4, 5, 6])]);
        expect(taken.isCompleteBlocked).toBe(true);
        expect(play(wrong, [submit('ana', [4, 5, 6])]).isCompleteBlocked).toBe(false);
    });

    it('scores once and ends the round once', () => {
        const ended = play(hunt, [...findAll('ana'), complete('ben')]);
        expect(ended.seats.ben).toMatchObject({ points: 3, tokens: 0 });
        expect(ended.seats.ana).toMatchObject({ points: 4, tokens: 1 });
        expect(play(ended, [complete('cal')])).toBe(ended);
        // The hunt's own timer goes off just afterwards.
        expect(play(ended, [[null, { type: 'timeUp', endsAt: hunt.endsAt }]])).toBe(ended);
    });
});

describe('the victory token', () => {
    it('goes to the most triplets when time runs out, with no clean sweep', () => {
        const state = timeUp(play(hunt, [submit('ben', [4, 5, 6])]));
        expect(state.result).toEqual({
            completeCallerId: null,
            tokenWinnerId: 'ben',
            isCleanSweep: false,
            missedTriplets: [
                [1, 2, 4],
                [3, 5, 8],
                [4, 7, 8],
            ],
        });
        expect(getTokens(state)).toEqual({ ana: 0, ben: 1, cal: 0 });
    });

    it('goes to nobody if nothing was found', () => {
        const state = timeUp(hunt);
        expect(state.result?.tokenWinnerId).toBeNull();
        expect(getTokens(state)).toEqual({ ana: 0, ben: 0, cal: 0 });
    });

    it('breaks ties by fewest mistakes, then by who got there first', () => {
        const race = [submit('ana', [4, 5, 6]), submit('ben', [4, 7, 8]), submit('ben', [1, 2, 4])];
        const level = play(hunt, [...race, submit('ana', [3, 5, 8])]);
        expect(timeUp(level).result?.tokenWinnerId).toBe('ben');
        const slip = play(hunt, [...race, submit('ben', [7, 8, 9]), submit('ana', [3, 5, 8])]);
        expect(timeUp(slip).result?.tokenWinnerId).toBe('ana');
    });
});

describe('moving on', () => {
    it('resets the round but not the match, and rejects answers from the round before', () => {
        const next = timeUp(play(hunt, [submit('ana', [4, 5, 6]), complete('ben')]));
        const second = timeUp(next);
        expect(second).toMatchObject({
            stage: 'intro',
            round: 2,
            board: null,
            found: [],
            isCompleteBlocked: false,
            result: null,
            seats: {
                ana: { points: 1, tokens: 1, roundPoints: 0 },
                ben: { points: -1, mistakes: 0, lockedUntil: null },
            },
        });
        const secondHunt = { ...timeUp(second), board: BOARD };
        expect(play(secondHunt, [submit('ana', [4, 5, 6], 1000, 1), complete('ana', 1000, 1)])).toBe(secondHunt);
    });

    it('adds up the tokens after the last round, then ends', () => {
        const reveal = timeUp({ ...play(hunt, [submit('ana', [4, 5, 6])]), round: 3 }, 3);
        const tally = timeUp(reveal, 3);
        expect(tally).toMatchObject({ stage: 'tally', isOver: false });
        expect(timeUp(tally, 3).isOver).toBe(true);
        // With no tokens there is nothing to add.
        expect(timeUp(timeUp({ ...hunt, round: 3 }, 3), 3).isOver).toBe(true);
    });

    it('is up to the host alone', () => {
        const wrong = play(hunt, [submit('ben', [7, 8, 9], 2000)]);
        expect(play(wrong, [['ben', { type: 'unlock', playerId: 'ben', lockedUntil: 5000 }]])).toBe(wrong);
        expect(play(wrong, [['ben', { type: 'timeUp', endsAt: wrong.endsAt }]])).toBe(wrong);
        expect(play(wrong, [[null, { type: 'unlock', playerId: 'ben', lockedUntil: 4000 }]])).toBe(wrong);
        const freed = play(wrong, [[null, { type: 'unlock', playerId: 'ben', lockedUntil: 5000 }]]);
        expect(freed.seats.ben?.lockedUntil).toBeNull();
    });
});

it('leaves time in the reveal for the token, however many were missed', () => {
    [0, 1, 2, 3, 4, 5, 6].forEach((count) =>
        expect(getRevealBeats(count).tokenAt).toBeLessThanOrEqual(CONFIG.REVEAL_MS - 3500),
    );
});

it('breaks a tie at the end by tokens, then by triplets found', () => {
    expect(getTiebreaks(play(hunt, findAll('ana'))).map(({ values }) => values.ana)).toEqual([0, 4]);
});

it('never shares the answers, or how many there are, before the round is over', () => {
    expect(getPublicState(intro).board).toBeNull();
    const state = play(hunt, [submit('ana', [4, 5, 6]), submit('ben', [7, 8, 9]), complete('cal')]);
    const shared = getPublicState(state);
    expect(Object.keys(shared).sort()).toEqual(
        [
            'board',
            'endsAt',
            'found',
            'isCompleteBlocked',
            'isOver',
            'lastEvent',
            'result',
            'round',
            'seats',
            'stage',
        ].sort(),
    );
    expect(shared.result).toBeNull();
    // Finding the last one must look just like finding any other.
    const last = getPublicState(play(hunt, findAll('ana')));
    expect(last).toMatchObject({ stage: 'hunting', result: null, isCompleteBlocked: false });
    expect(Object.keys(last.seats.ana!).sort()).toEqual(['lockedUntil', 'points', 'roundPoints', 'tokens']);
});
