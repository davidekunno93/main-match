import { Suspense } from 'react';
import type { RegisteredGame } from '@/games/types';
import type { Room } from '@/room/types';

type GameStageProps = {
    room: Room;
    game: RegisteredGame;
    onGameAction: (action: unknown) => void;
};

/** Hands the screen to the game, and speaks up only when a player drops out. */
const GameStage = ({ room, game, onGameAction }: GameStageProps) => {
    const awayNames = room.players.filter((player) => !player.isConnected).map((player) => player.name);

    return (
        <>
            {awayNames.length > 0 && (
                <p
                    role="status"
                    className="bg-ink px-24 py-4 text-center text-[2rem] leading-tight font-semibold text-host"
                >
                    Lost connection: {awayNames.join(', ')}. Scan again or enter {room.code} to get back in.
                </p>
            )}
            <Suspense>
                <game.HostView
                    state={room.gameState}
                    settings={room.settings}
                    players={room.players}
                    dispatch={onGameAction}
                />
            </Suspense>
        </>
    );
};

export default GameStage;
