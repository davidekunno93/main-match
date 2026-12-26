import type { Tiebreak } from '@/games/types';
import type { Player } from '@/room/types';

export type Standing = { player: Player; score: number; rank: number };

/** Highest score first, then by each tiebreak in turn. Players still level share a rank: 1, 1, 3. */
export const getStandings = (
    players: Player[],
    scores: Record<string, number>,
    tiebreaks: Tiebreak[] | null = null,
): Standing[] => {
    const scoreOf = (player: Player) => scores[player.id] ?? 0;
    const criteria = [scores, ...(tiebreaks ?? []).map(({ values }) => values)];
    const isAhead = (a: Player, b: Player) => {
        const deciding = criteria.find((values) => (values[a.id] ?? 0) !== (values[b.id] ?? 0));
        return deciding !== undefined && (deciding[a.id] ?? 0) > (deciding[b.id] ?? 0);
    };
    return players
        .map((player) => ({
            player,
            score: scoreOf(player),
            rank: 1 + players.filter((other) => isAhead(other, player)).length,
        }))
        .sort((a, b) => a.rank - b.rank);
};

/** What put the winner ahead of a runner-up on the same points, e.g. "victory tokens". */
export const getDecidingTiebreak = (standings: Standing[], tiebreaks: Tiebreak[] | null) => {
    const [first, second] = standings;
    if (!first || !second || second.rank === 1 || first.score !== second.score) return undefined;
    return tiebreaks?.find(({ values }) => (values[first.player.id] ?? 0) !== (values[second.player.id] ?? 0))?.label;
};
