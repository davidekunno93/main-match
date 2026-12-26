import type { Player } from '@/room/types';
import { useStepsSince } from '@/utils/useStepsSince';
import { formatPoints } from '@/utils/points';
import { TALLY_HOLD_MS, TALLY_STEP_MS } from '@/utils/tokenTally';
import PlayerMask from './PlayerMask';
import TokenCount from './TokenCount';

const ROW_REM = 6.75;

type TokenTallyProps = {
    players: Player[];
    /** Points here are without the tokens. */
    seats: Record<string, { points: number; tokens: number }>;
    tokenValue: number;
    /** The stage must last getTallyMs. */
    endsAt: number;
};

/** Turns everyone's tokens into points, one at a time, and moves players up as they overtake. */
const TokenTally = ({ players, seats, tokenValue, endsAt }: TokenTallyProps) => {
    const mostTokens = Math.max(...Object.values(seats).map((seat) => seat.tokens));
    const startAt = endsAt - TALLY_HOLD_MS - mostTokens * TALLY_STEP_MS;
    const counted = useStepsSince(startAt, TALLY_STEP_MS, mostTokens);

    const rows = players.flatMap((player) => {
        const seat = seats[player.id];
        if (!seat) return [];
        const added = Math.min(counted, seat.tokens);
        return [{ player, points: seat.points + added * tokenValue, left: seat.tokens - added }];
    });
    const order = [...rows].sort((a, b) => b.points - a.points);

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <header className="flex h-36 shrink-0 items-center justify-center surface-day">
                <h1 className="w-[108rem] font-display text-8xl leading-none font-extrabold">Adding up the tokens</h1>
            </header>
            <div className="flex min-h-0 flex-1 items-center justify-center surface-night">
                <ul className="relative w-[80rem]" style={{ height: `${rows.length * ROW_REM}rem` }}>
                    {rows.map((row) => (
                        <li
                            key={row.player.id}
                            className="absolute inset-x-0 top-0 flex h-24 items-center gap-6 px-6 text-[2.75rem] leading-none font-semibold surface-felt transition-transform duration-300 motion-reduce:transition-none"
                            style={{ transform: `translateY(${order.indexOf(row) * ROW_REM}rem)` }}
                        >
                            <PlayerMask maskId={row.player.maskId} isDecorative className="size-20" />
                            <span className="flex-1">{row.player.name}</span>
                            <TokenCount count={row.left} maxShown={8} className="text-[3.25rem]" />
                            <span className="w-32 -translate-y-1 text-right font-display text-7xl font-bold text-brass">
                                {formatPoints(row.points)}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default TokenTally;
