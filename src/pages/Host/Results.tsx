import PlayerMask from '@/components/PlayerMask';
import TokenCount from '@/components/TokenCount';
import type { Room } from '@/room/types';
import { getDecidingTiebreak, getStandings } from '@/utils/scores';

const BURST_POINTS =
    '150,0 171,71 225,20 208,92 280,75 229,129 300,150 229,171 280,225 208,208 225,280 171,229 150,300 129,229 75,280 92,208 20,225 71,171 0,150 71,129 20,75 92,92 75,20 129,71';

const Results = ({ room }: { room: Room }) => {
    const standings = getStandings(room.players, room.scores ?? {}, room.tiebreaks);
    const decidingTiebreak = getDecidingTiebreak(standings, room.tiebreaks);
    const winners = standings.filter(({ rank }) => rank === 1).map(({ player }) => player);
    const leader = room.players.find((player) => player.id === room.leaderId);
    // The brass burst is only ever for one player, so a tie doesn't get it.
    const soleWinner = winners.length === 1 ? winners[0] : undefined;

    return (
        <div className="flex flex-1 items-center justify-center surface-day">
            <div className="grid w-[108rem] grid-cols-[54rem_1fr] items-center gap-16">
                <div className="flex flex-col items-center gap-10 text-center">
                    {soleWinner ? (
                        <div className="relative grid size-130 place-items-center">
                            <svg aria-hidden viewBox="0 0 300 300" className="absolute inset-0">
                                <polygon fill="var(--color-brass)" points={BURST_POINTS} />
                            </svg>
                            <PlayerMask maskId={soleWinner.maskId} className="relative size-90" />
                        </div>
                    ) : (
                        <div className="flex flex-wrap justify-center gap-4">
                            {winners.map((player) => (
                                <PlayerMask key={player.id} maskId={player.maskId} className="size-48" />
                            ))}
                        </div>
                    )}
                    <h1 className="font-display text-[10rem] leading-[0.85] font-extrabold">
                        {soleWinner ? `${soleWinner.name} wins` : 'Nobody blinked'}
                    </h1>
                    {decidingTiebreak && (
                        <p className="text-[2.5rem] leading-[1.1] font-bold">
                            Level on points, ahead on {decidingTiebreak}
                        </p>
                    )}
                    {!soleWinner && (
                        <p className="text-[3.25rem] leading-[1.1] font-bold">It's a {winners.length}-way tie</p>
                    )}
                </div>
                <div className="flex flex-col gap-8">
                    <ol className="flex flex-col gap-2.5">
                        {standings.map(({ player, score, rank }) => (
                            <li
                                key={player.id}
                                className="flex items-center gap-5 px-5 py-1.5 text-[2.5rem] leading-none font-semibold surface-felt"
                            >
                                <span className="w-10 font-display text-5xl font-bold">{rank}</span>
                                <PlayerMask isDecorative maskId={player.maskId} className="size-20" />
                                <span className="flex-1">{player.name}</span>
                                {room.tokens && (
                                    <TokenCount
                                        count={room.tokens[player.id] ?? 0}
                                        maxShown={5}
                                        className="text-[3.375rem]"
                                    />
                                )}
                                <span className="font-display text-6xl font-bold text-brass">{score}</span>
                            </li>
                        ))}
                    </ol>
                    {leader && <p className="text-[2rem] font-semibold">{leader.name} picks what's next</p>}
                </div>
            </div>
        </div>
    );
};

export default Results;
