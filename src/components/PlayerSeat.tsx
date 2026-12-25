import type { Player } from '@/room/types';
import { cn } from '@/utils/cn';
import PlayerMask from './PlayerMask';

type PlayerSeatProps = {
    player: Player;
    /** Sits under the name, e.g. a score. */
    children?: React.ReactNode;
    className?: string;
};

/** A player at the table, for host screens. Fades while they are disconnected. */
const PlayerSeat = ({ player, children, className }: PlayerSeatProps) => (
    <div
        className={cn(
            'flex h-full w-52 flex-col items-center gap-1.5 px-3 pt-3.5 pb-3 text-center surface-felt',
            !player.isConnected && 'opacity-45',
            className,
        )}
    >
        <PlayerMask maskId={player.maskId} className="size-28" />
        <span className="text-[1.875rem] leading-none font-semibold">{player.name}</span>
        {!player.isConnected && <span className="text-[1.75rem] leading-none">Away</span>}
        {children}
    </div>
);

export default PlayerSeat;
