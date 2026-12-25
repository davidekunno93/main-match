import Button from '@/components/Button';
import { MAX_ROOM_PLAYERS } from '@/room/masks';
import type { PublicRoom } from '@/room/types';

type LeaderLobbyProps = {
    room: PublicRoom;
    onStartChoosing: () => void;
    onHandOver: () => void;
    onLeave: () => void;
};

const LeaderLobby = ({ room, onStartChoosing, onHandOver, onLeave }: LeaderLobbyProps) => (
    <div className="flex flex-1 flex-col gap-4.5">
        <h1 className="font-display text-5xl leading-none font-bold">Is everyone in?</h1>
        <p className="text-xl leading-snug">
            You are the main player, so you pick the games. Anyone late can still join after this.
        </p>
        <p className="text-[1.375rem] leading-snug text-host">
            {room.players.length} of {MAX_ROOM_PLAYERS} seated.
        </p>
        <div className="mt-auto flex flex-col gap-4.5">
            <Button onClick={onStartChoosing}>Everyone's in</Button>
            {room.players.length > 1 && (
                <Button variant="secondary" onClick={onHandOver}>
                    Change main player
                </Button>
            )}
            <Button variant="secondary" onClick={onLeave}>
                Leave the table
            </Button>
        </div>
    </div>
);

export default LeaderLobby;
