import MainPlayerTag from '@/components/MainPlayerTag';
import PlayerMask from '@/components/PlayerMask';
import type { Player } from '@/room/types';

type PhoneHeaderProps = {
    me: Player;
    isLeader: boolean;
};

/** Your mask stays top left on every screen, so you never forget who you are being. */
const PhoneHeader = ({ me, isLeader }: PhoneHeaderProps) => (
    <header className="flex items-center gap-3 text-xl font-semibold">
        <PlayerMask maskId={me.maskId} className="size-12" />
        <span className="flex-1">{me.name}</span>
        {isLeader && <MainPlayerTag />}
    </header>
);

export default PhoneHeader;
