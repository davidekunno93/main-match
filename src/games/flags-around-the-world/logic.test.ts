import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getStandings } from '@/utils/scores';
import { FLAG_POOL, LOOKALIKES, NEAR_IDENTICAL } from './flagData';
import { createFlagRound, getLookalikes } from './flagRound';
import {
    CONFIG,
    createInitialState,
    getPrivateState,
    getPublicState,
    getRevealBeats,
    getScores,
    getTiebreaks,
    getTokens,
    getTrap,
    reduce,
    type FlagsAction,
    type FlagsState,
} from './logic';

/** The example round from the rules. */
const SEQUENCE = ['jp', 'ie', 'br', 'ml', 'no', 'ke', 'nl', 'cu', 'in', 'gh'];
const TARGETS = ['ie', 'br', 'no', 'ke', 'in'];
const DECOYS = ['ci', 'it', 'ne', 'is', 'sn', 'gn', 'ru', 'py', 'bd', 'bo'];
DECOYS.push('ca', 'gr', 'vn', 'cl', 'za', 'jm', 'th', 'pt', 'uy', 'ma');
const EXAMPLE = { sequence: SEQUENCE, targets: TARGETS, grid: [...TARGETS, ...DECOYS] };

const makeContext = (now = 0, away: string[] = [], rounds = 3) => ({
    players: ['ana', 'ben', 'cal', 'dee'].map((id) => ({
        id,
        name: id,
        maskId: 'owl' as const,
        deviceId: id,
        isConnected: !away.includes(id),
    })),
    settings: { rounds, repeats: 3, hasLookalikes: true },
    now,
});
type Move = [senderId: string | null, action: FlagsAction, now?: number];

const play = (state: FlagsState, moves: Move[], away: string[] = []) =>
    moves.reduce(
        (current, [senderId, action, now]) => reduce(current, action, { ...makeContext(now, away), senderId }),
        state,
    );
const pick = (id: string, flags: string[], round = 1): Move => [id, { type: 'updateSelection', round, flags }];
const lock = (id: string, flags: string[], now = 0, round = 1): Move => [id, { type: 'lockIn', round, flags }, now];
const timeUp = (state: FlagsState) => play(state, [[null, { type: 'timeUp', endsAt: state.endsAt }, state.endsAt]]);

const intro: FlagsState = { ...createInitialState(makeContext()), ...EXAMPLE };
const answering = timeUp(timeUp(timeUp(intro)));

describe('the flags', () => {
    it('has 195 countries, each with a picture, and no unknown codes in the groups', () => {
        expect(FLAG_POOL).toHaveLength(195);
        FLAG_POOL.forEach((code) => expect(existsSync(`node_modules/flag-icons/flags/4x3/${code}.svg`)).toBe(true));
        [...NEAR_IDENTICAL, ...LOOKALIKES].flat().forEach((code) => expect(FLAG_POOL).toContain(code));
    });

    it.each([true, false])('makes fair rounds (look-alikes: %s)', (hasLookalikes) => {
        for (let match = 0; match < 1000; match++) {
            const used: string[] = [];
            for (let round = 0; round < 3; round++) {
                const { sequence, targets, grid } = createFlagRound(used, hasLookalikes);
                const inRound = new Set([...sequence, ...grid]);
                const isFair =
                    new Set(sequence).size === 10 &&
                    new Set(grid).size === 25 &&
                    grid.length === 25 &&
                    sequence.every((flag) => !used.includes(flag)) &&
                    NEAR_IDENTICAL.every((group) => group.filter((flag) => inRound.has(flag)).length <= 1);
                expect(isFair).toBe(true);
                expect(grid.filter((flag) => sequence.includes(flag)).sort()).toEqual([...targets].sort());
                expect(targets).toHaveLength(5);
                const traps = grid.filter((flag) => !sequence.includes(flag) && getLookalikes(sequence).includes(flag));
                if (!hasLookalikes) expect(traps).toEqual([]);
                used.push(...sequence);
            }
        }
    });
});

it('walks through the stages on time', () => {
    const memorize = timeUp(intro);
    expect(memorize).toMatchObject({ stage: 'memorize', endsAt: 3000 + 30_000 });
    expect(timeUp(memorize)).toMatchObject({ stage: 'waiting', endsAt: 33_000 + 5000 });
    expect(answering).toMatchObject({ stage: 'answering', endsAt: 38_000 + 60_000 });
    const next = timeUp(timeUp(answering));
    expect(next).toMatchObject({ stage: 'intro', round: 2, result: null, usedFlags: SEQUENCE });
    expect(next.sequence.some((flag) => SEQUENCE.includes(flag))).toBe(false);
});

it('plays the example round to the example result', () => {
    const moves = [
        lock('cal', ['ci', 'br', 'is', 'ke', 'in'], 22_000),
        lock('ben', ['ie', 'br', 'no', 'ke', 'ne'], 30_000),
        lock('ana', TARGETS, 41_000),
    ];
    expect(play(answering, moves).stage).toBe('answering');
    const state = play(answering, [...moves, lock('dee', TARGETS, 48_000)]);
    expect(state).toMatchObject({ stage: 'reveal', endsAt: 48_000 + CONFIG.REVEAL_MS });
    expect(state.result).toMatchObject({
        roundScores: { ana: 5, ben: 4, cal: 3, dee: 5 },
        winnerIds: ['ana'],
        isCleanSweep: false,
    });
    expect(getTokens(state)).toEqual({ ana: 1, ben: 0, cal: 0, dee: 0 });
    expect(getScores(state)).toEqual({ ana: 6, ben: 4, cal: 3, dee: 5 });
    expect(getRevealBeats(state.result!).tokenAt).toBeLessThanOrEqual(CONFIG.REVEAL_MS - 3500);
});

describe('picking', () => {
    it('can change until locked in, which is final', () => {
        const picked = play(answering, [pick('ana', ['ie', 'ci']), pick('ana', ['ie'])]);
        expect(getPrivateState(picked, 'ana').selection).toEqual(['ie']);
        const locked = play(picked, [lock('ana', TARGETS)]);
        expect(play(locked, [pick('ana', []), lock('ana', DECOYS.slice(0, 5))])).toBe(locked);
    });

    it('ignores answers that make no sense', () => {
        const bad = [
            TARGETS.slice(0, 4),
            [...TARGETS, 'ci'],
            ['ie', 'ie', 'br', 'no', 'ke'],
            ['jp', ...TARGETS.slice(1)],
        ];
        bad.push(undefined as unknown as string[]);
        bad.forEach((flags) => expect(play(answering, [lock('ana', flags)])).toBe(answering));
        expect(play(answering, [pick('ana', [...TARGETS, 'ci']), pick('ana', ['jp']), pick('zoe', ['ie'])])).toBe(
            answering,
        );
        expect(play(answering, [pick('ana', ['ie'], 2), lock('ana', TARGETS, 0, 2)])).toBe(answering);
        expect(play(intro, [pick('ana', ['ie'])])).toBe(intro);
        expect(play(answering, [['ana', { type: 'timeUp', endsAt: answering.endsAt }]])).toBe(answering);
        expect(play(answering, [[null, { type: 'timeUp', endsAt: intro.endsAt }]])).toBe(answering);
    });

    it('counts what was picked when time runs out, behind anyone who locked in', () => {
        const state = timeUp(
            play(answering, [pick('ana', ['ie', 'br', 'no']), lock('ben', ['ie', 'br', 'no', 'ci', 'it'])]),
        );
        expect(state.result).toMatchObject({ roundScores: { ana: 3, ben: 3, cal: 0 }, winnerIds: ['ben'] });
    });

    it('shares the token between tied players who all ran out of time, unless nobody scored', () => {
        const shared = timeUp(play(answering, [pick('ana', ['ie']), pick('ben', ['br'])]));
        expect(getTokens(shared)).toEqual({ ana: 1, ben: 1, cal: 0, dee: 0 });
        expect(timeUp(play(answering, [lock('ana', DECOYS.slice(0, 5))])).result?.winnerIds).toEqual([]);
    });

    it('stops waiting for players who have gone, but never for the rest', () => {
        const waiting = play(answering, [lock('ana', TARGETS), lock('ben', TARGETS), lock('cal', TARGETS)]);
        const skip: Move = [null, { type: 'skipAway' }];
        expect(play(waiting, [skip])).toBe(waiting);
        expect(play(waiting, [skip], ['dee']).stage).toBe('reveal');
    });
});

it('gives two tokens to the only player who finds all five, but not in a tiebreaker', () => {
    const moves = [lock('ben', DECOYS.slice(0, 5), 1), lock('ana', TARGETS, 2)];
    const sweep = timeUp(play(answering, moves));
    expect(sweep.result).toMatchObject({ winnerIds: ['ana'], isCleanSweep: true });
    expect(getTokens(sweep)).toEqual({ ana: 2, ben: 0, cal: 0, dee: 0 });
    // Being picked counts, even if they never locked in.
    expect(getTokens(timeUp(play(answering, [pick('cal', TARGETS)]))).cal).toBe(2);
    const four = timeUp(play(answering, [lock('ana', [...TARGETS.slice(0, 4), 'ci'])]));
    expect(four.result?.isCleanSweep).toBe(false);
    const tiebreaker = timeUp(play({ ...answering, tiebreakIds: ['ana', 'ben'] }, [pick('ana', TARGETS)]));
    expect(tiebreaker.result).toMatchObject({ winnerIds: ['ana'], isCleanSweep: false });
    expect(getTokens(tiebreaker).ana).toBe(0);
});

it('finds the flag that caught the most players, and what it looks like', () => {
    const state = timeUp(
        play(answering, [pick('ana', ['ci', 'ca']), pick('ben', ['ie', 'ci']), pick('cal', ['ca', 'ci'])]),
    );
    expect(getTrap(state.result!)).toEqual({ flag: 'ci', playerIds: ['ana', 'ben', 'cal'], twin: 'ie' });
    expect(getTrap(timeUp(play(answering, [pick('ana', ['ie'])])).result!)).toBeNull();
});

describe('the end', () => {
    const withTotals = (points: number[]): FlagsState => ({
        ...timeUp(answering),
        round: 3,
        seats: Object.fromEntries(
            ['ana', 'ben', 'cal', 'dee'].map((id, i) => [
                id,
                { points: points[i]!, tokens: 1, selection: [], lockedInAt: null },
            ]),
        ),
    });
    const settle = (points: number[]) => timeUp(timeUp(withTotals(points)));

    it('adds up the tokens, then ends if one player leads', () => {
        expect(timeUp(withTotals([9, 7, 7, 1])).stage).toBe('tally');
        // A tie for second is shared.
        expect(settle([9, 7, 7, 1])).toMatchObject({ isOver: true, tiebreakIds: [] });
    });

    it('plays one tiebreaker for first place, which changes no totals', () => {
        const start = { ...settle([9, 9, 7, 1]), ...EXAMPLE };
        expect(start).toMatchObject({ stage: 'intro', round: 4, tiebreakIds: ['ana', 'ben'], isOver: false });
        const answer = timeUp(timeUp(timeUp(start)));
        expect(play(answer, [lock('cal', TARGETS, 0, 4), pick('dee', ['ie'], 4)])).toBe(answer);
        const reveal = play(answer, [lock('ana', DECOYS.slice(0, 5), 1, 4), lock('ben', TARGETS, 2, 4)]);
        expect(reveal).toMatchObject({ stage: 'reveal', result: { winnerIds: ['ben'] } });
        const over = timeUp(reveal);
        expect(over.isOver).toBe(true);
        expect(getScores(over)).toEqual({ ana: 10, ben: 10, cal: 8, dee: 2 });
        const standings = getStandings(makeContext().players, getScores(over), getTiebreaks(over));
        expect(standings.map(({ player, rank }) => [player.id, rank])).toEqual([
            ['ben', 1],
            ['ana', 2],
            ['cal', 3],
            ['dee', 4],
        ]);
    });

    it('goes to whoever locked in first if the tiebreaker is level, even on nothing, and is shared if nobody did', () => {
        const start = { ...settle([9, 9, 7, 1]), ...EXAMPLE };
        const answer = timeUp(timeUp(timeUp(start)));
        const wrong = DECOYS.slice(0, 5);
        const level = play(answer, [lock('ben', wrong, 1, 4), lock('ana', wrong, 2, 4)]);
        expect(level.result?.winnerIds).toEqual(['ben']);
        expect(timeUp(answer).result?.winnerIds).toEqual(['ana', 'ben']);
    });
});

it('keeps the flags, the answers and everyone’s picks secret until their time', () => {
    const secrets = (state: FlagsState) => JSON.stringify(getPublicState(state));
    [intro, timeUp(intro), timeUp(timeUp(intro))].forEach((state) => {
        expect(getPublicState(state)).toMatchObject({ grid: null, result: null });
        expect(Object.keys(getPublicState(state))).not.toContain('sequence');
        expect(secrets(state)).not.toMatch(/"(ie|br|jp|ci)"/);
    });
    const picked = play(answering, [pick('ana', ['ie']), lock('ben', TARGETS)]);
    const shared = getPublicState(picked);
    expect(Object.keys(shared).sort()).toEqual(
        ['endsAt', 'grid', 'isOver', 'result', 'round', 'seats', 'stage', 'tiebreakIds'].sort(),
    );
    expect(shared).toMatchObject({ grid: EXAMPLE.grid, result: null });
    expect(shared.seats).toMatchObject({ ana: { hasLockedIn: false }, ben: { hasLockedIn: true } });
    expect(Object.keys(shared.seats.ben!).sort()).toEqual(['hasLockedIn', 'points', 'tokens']);
    expect(getPrivateState(picked, 'cal')).toEqual({ selection: [] });
});
