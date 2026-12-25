import PlayerMask from '@/components/PlayerMask';
import type { Player } from '@/room/types';

type ReclaimSeatProps = {
    seats: Player[];
    onClaim: (playerId: string) => void;
};

/** For players who come back on another phone or browser, which the room doesn't recognise. */
const ReclaimSeat = ({ seats, onClaim }: ReclaimSeatProps) => (
    <section aria-labelledby="reclaim-heading">
        <h2 id="reclaim-heading" className="mb-3 text-xl font-semibold">
            Already playing? Tap your mask to get back in.
        </h2>
        <ul className="grid grid-cols-2 gap-3.5">
            {seats.map((player) => (
                <li key={player.id}>
                    <button
                        type="button"
                        onClick={() => onClaim(player.id)}
                        className="flex w-full items-center gap-3 bg-slab px-3 py-2 text-2xl font-bold"
                    >
                        <PlayerMask isDecorative maskId={player.maskId} className="size-14" />
                        {player.name}
                    </button>
                </li>
            ))}
        </ul>
    </section>
);

export default ReclaimSeat;
