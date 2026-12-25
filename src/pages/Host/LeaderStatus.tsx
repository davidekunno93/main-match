import MainPlayerTag from '@/components/MainPlayerTag';
import PlayerMask from '@/components/PlayerMask';
import type { Room } from '@/room/types';

type LeaderStatusProps = {
    room: Room;
    /** Follows the leader's name: "is choosing". */
    doing: string;
};

/** Who is in control, and what everyone is waiting for. */
const LeaderStatus = ({ room, doing }: LeaderStatusProps) => {
    const leader = room.players.find((player) => player.id === room.leaderId);
    if (!leader) return null;

    return (
        <div className="flex items-center gap-7">
            <PlayerMask maskId={leader.maskId} className={leader.isConnected ? 'size-45' : 'size-45 opacity-45'} />
            <div className="flex flex-col items-start gap-3.5">
                <span className="text-[2.75rem] leading-[1.05] font-bold">
                    {leader.name} {leader.isConnected ? doing : 'lost connection'}
                </span>
                <MainPlayerTag className="px-3.5 pt-1.75 pb-2.25 text-[1.75rem]" />
            </div>
        </div>
    );
};

export default LeaderStatus;
