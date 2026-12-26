import type { Player } from '@/room/types';
import { formatPoints } from '@/utils/points';
import PlayerSeat from './PlayerSeat';
import TokenCount from './TokenCount';

export type ScoreRow = {
    player: Player;
    points: number;
    tokens: number;
    /** Decides who is first: the points, plus what the tokens are worth. */
    total: number;
    /** Gets the brass ring, once their win may be shown. */
    isWinner: boolean;
    /** A word below the score, e.g. "Locked in". Give every row one, even if empty, so the strip keeps its height. */
    note?: string;
};

/** Everyone's score along the bottom of the TV. */
const ScoreStrip = ({ rows }: { rows: ScoreRow[] }) => {
    const topTotal = Math.max(...rows.map(({ total }) => total));

    return (
        <div className="flex shrink-0 justify-center py-3 surface-day">
            <ul className={`flex w-[108rem] justify-center ${rows.length <= 4 ? 'gap-16' : 'gap-2'}`}>
                {rows.map(({ player, points, tokens, total, isWinner, note }) => (
                    <li key={player.id} className="relative">
                        {topTotal > 0 && total === topTotal && (
                            <span className="absolute top-0 left-0 z-10 bg-brass px-2.5 pt-1 pb-2 text-[1.75rem] leading-none font-bold text-ink">
                                1st
                            </span>
                        )}
                        <PlayerSeat
                            player={player}
                            className={isWinner ? 'shadow-[0_0_0_0.5rem_var(--color-brass)]' : undefined}
                        >
                            <span className="flex h-13 items-center justify-center gap-3 text-brass">
                                <span className="-translate-y-1 font-display text-[3.25rem] leading-none font-bold">
                                    <span className="sr-only">Points: </span>
                                    {formatPoints(points)}
                                </span>
                                <TokenCount count={tokens} maxShown={2} className="text-[2.25rem]" />
                            </span>
                            {note !== undefined && (
                                <span className="text-[1.75rem] leading-none font-semibold">{note || '\u00a0'}</span>
                            )}
                        </PlayerSeat>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default ScoreStrip;
