import type { Player } from '@/room/types';

export type Standing = { player: Player; score: number; rank: number };

/** Highest score first. Tied players share a rank: 1, 1, 3. */
export const getStandings = (players: Player[], scores: Record<string, number>): Standing[] => {
    const scoreOf = (player: Player) => scores[player.id] ?? 0;
    return players
        .map((player) => ({
            player,
            score: scoreOf(player),
            rank: 1 + players.filter((other) => scoreOf(other) > scoreOf(player)).length,
        }))
        .sort((a, b) => a.rank - b.rank);
};
