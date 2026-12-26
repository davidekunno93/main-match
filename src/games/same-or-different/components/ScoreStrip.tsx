import PlayerSeat from '@/components/PlayerSeat';
import TokenCount from '@/components/TokenCount';
import type { Player } from '@/room/types';
import { formatPoints } from '../format';
import { getTotal, getTokensWon, type SameOrDifferentPublic } from '../logic';

type ScoreStripProps = {
    view: SameOrDifferentPublic;
    players: Player[];
    /** Until then, the new token must not show. */
    isTokenAwarded: boolean;
};

const ScoreStrip = ({ view, players, isTokenAwarded }: ScoreStripProps) => {
    const { result, seats } = view;
    const rows = players.flatMap((player) => {
        const seat = seats[player.id];
        if (!seat) return [];
        const isWinner = result?.tokenWinnerId === player.id;
        const pending = isWinner && !isTokenAwarded ? getTokensWon(result) : 0;
        const tokens = seat.tokens - pending;
        return [{ player, seat, tokens, isWinner, total: getTotal({ points: seat.points, tokens }) }];
    });
    const topTotal = Math.max(...rows.map(({ total }) => total));

    return (
        <div className="flex shrink-0 justify-center py-3 surface-day">
            <ul className={`flex w-[108rem] justify-center ${players.length <= 4 ? 'gap-16' : 'gap-2'}`}>
                {rows.map(({ player, seat, tokens, isWinner, total }) => (
                    <li key={player.id} className="relative">
                        {topTotal > 0 && total === topTotal && (
                            <span className="absolute top-0 left-0 z-10 bg-brass px-2.5 pt-1 pb-2 text-[1.75rem] leading-none font-bold text-ink">
                                1st
                            </span>
                        )}
                        <PlayerSeat
                            player={player}
                            className={
                                isWinner && isTokenAwarded ? 'shadow-[0_0_0_0.5rem_var(--color-brass)]' : undefined
                            }
                        >
                            <span className="flex h-13 items-center justify-center gap-3 text-brass">
                                <span className="-translate-y-1 font-display text-[3.25rem] leading-none font-bold">
                                    <span className="sr-only">Points: </span>
                                    {formatPoints(seat.points)}
                                </span>
                                <TokenCount count={tokens} maxShown={2} className="text-[2.25rem]" />
                            </span>
                        </PlayerSeat>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default ScoreStrip;
