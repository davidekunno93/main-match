import Button from '@/components/Button';
import MainPlayerTag from '@/components/MainPlayerTag';
import PlayerMask from '@/components/PlayerMask';
import { getGame } from '@/games/registry';
import type { Player, PublicRoom } from '@/room/types';

type WaitingViewProps = {
    room: PublicRoom;
    me: Player;
    leader: Player;
    onLeave: () => void;
};

/** For everyone but the leader, whenever the leader is deciding something. */
const WaitingView = ({ room, me, leader, onLeave }: WaitingViewProps) => {
    const game = getGame(room.gameId);
    const isInLobby = room.phase === 'lobby';
    const title = {
        lobby: "You're in",
        select: `${leader.name} is choosing`,
        setup: game?.name,
        playing: null,
        results: null,
    }[room.phase];

    return (
        <div className="flex flex-1 flex-col">
            <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
                <PlayerMask maskId={(isInLobby ? me : leader).maskId} className="size-60" />
                {!isInLobby && <MainPlayerTag className="text-xl" />}
                <h1 className="font-display text-6xl leading-[0.95] font-bold text-balance">{title}</h1>
                {game && <p className="text-xl leading-snug">{game.howToPlay}</p>}
                <p className="text-[1.375rem] leading-snug text-host">
                    {isInLobby ? `${leader.name} will pick the game. ` : ''}Watch the main screen.
                </p>
            </div>
            <Button variant="secondary" onClick={onLeave}>
                Leave the table
            </Button>
        </div>
    );
};

export default WaitingView;
