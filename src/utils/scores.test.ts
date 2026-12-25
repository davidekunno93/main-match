import { expect, it } from 'vitest';
import { getStandings } from './scores';

it('ranks by score, shares ranks on ties and counts missing scores as zero', () => {
    const players = ['a', 'b', 'c', 'd'].map((id) => ({
        id,
        name: id,
        maskId: 'owl' as const,
        deviceId: id,
        isConnected: true,
    }));
    const standings = getStandings(players, { a: 1, b: 5, c: 5 });
    expect(standings.map(({ player, rank }) => [player.id, rank])).toEqual([
        ['b', 1],
        ['c', 1],
        ['a', 3],
        ['d', 4],
    ]);
});
