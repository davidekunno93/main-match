import PlayerMask from '@/components/PlayerMask';
import type { Player } from '@/room/types';
import { cn } from '@/utils/cn';
import type { FoundTriplet } from '../logic';
import { formatTriplet, type Triplet } from '../tiles';

type TripletListProps = {
    found: FoundTriplet[];
    /** Only once the round is over. */
    missed: Triplet[];
    /** The missed one that the board is showing now. */
    current: Triplet | null;
    players: Player[];
};

const ROW_CLASS = 'flex h-18 items-center gap-4 px-3 text-[2.25rem] leading-none font-bold';

/** Everything found this round. Never hint at how many there are, e.g. with empty rows. */
const TripletList = ({ found, missed, current, players }: TripletListProps) => (
    <ul className="grid min-h-60 grid-cols-2 content-start gap-x-4 gap-y-3">
        {found.map(({ positions, finderId }) => {
            const finder = players.find((player) => player.id === finderId);
            return (
                <li key={formatTriplet(positions)} className={cn(ROW_CLASS, 'bg-shade')}>
                    {finder && <PlayerMask maskId={finder.maskId} isDecorative className="size-14" />}
                    <span className="whitespace-nowrap tabular-nums">{formatTriplet(positions)}</span>
                    <span className="flex-1 text-right text-[1.75rem] font-semibold">{finder?.name}</span>
                </li>
            );
        })}
        {missed.map((positions) => (
            <li
                key={formatTriplet(positions)}
                className={cn(ROW_CLASS, 'border-2 border-slab-text', positions === current && 'border-brass')}
            >
                <span className="whitespace-nowrap tabular-nums">{formatTriplet(positions)}</span>
                <span className="flex-1 text-right text-[1.75rem] font-semibold">Missed</span>
            </li>
        ))}
    </ul>
);

export default TripletList;
