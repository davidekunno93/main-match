import { expect, it } from 'vitest';
import type { Tiebreak } from '@/games/types';
import { getDecidingTiebreak, getStandings } from './scores';

const players = ['a', 'b', 'c', 'd'].map((id) => ({
    id,
    name: id,
    maskId: 'owl' as const,
    deviceId: id,
    isConnected: true,
}));
const getRanks = (scores: Record<string, number>, tiebreaks?: Tiebreak[]) =>
    getStandings(players, scores, tiebreaks).map(({ player, rank }) => [player.id, rank]);

it('ranks by score, shares ranks on ties and counts missing scores as zero', () => {
    expect(getRanks({ a: 1, b: 5, c: 5 })).toEqual([
        ['b', 1],
        ['c', 1],
        ['a', 3],
        ['d', 4],
    ]);
});

it('uses tiebreaks in order, and only between players with the same score', () => {
    const scores = { a: 5, b: 5, c: 5, d: 4 };
    const tiebreaks: Tiebreak[] = [
        { label: 'tokens', values: { a: 1, b: 2, c: 2, d: 9 } },
        { label: 'finds', values: { a: 9, b: 3, c: 4 } },
    ];
    expect(getRanks(scores, tiebreaks)).toEqual([
        ['c', 1],
        ['b', 2],
        ['a', 3],
        ['d', 4],
    ]);
    expect(getDecidingTiebreak(getStandings(players, scores, tiebreaks), tiebreaks)).toBe('finds');
    // Won outright, or not won by anyone.
    expect(getDecidingTiebreak(getStandings(players, { a: 1 }, tiebreaks), tiebreaks)).toBeUndefined();
    expect(getDecidingTiebreak(getStandings(players, { a: 5, b: 5 }), null)).toBeUndefined();
});
