import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Message from '@/components/Message';
import { PATHS } from '@/constants/routes';
import { getGame } from '@/games/registry';
import { useHostRoom } from '@/room/useHostRoom';
import GameSelection from './GameSelection';
import GameStage from './GameStage';
import HowToPlay from './HowToPlay';
import Lobby from './Lobby';
import Results from './Results';
import Setup from './Setup';

/** The big screen for one room. The room's phase decides what is on it. */
const HostPage = () => {
    const { roomCode = '' } = useParams();
    const navigate = useNavigate();
    const { room, dispatch, dispatchGameAction, closeRoom } = useHostRoom(roomCode);

    const handleRemovePlayer = (playerId: string) => dispatch({ type: 'removePlayer', playerId });

    const handleSceneEnd = useCallback((scene: number) => dispatch({ type: 'storySceneEnded', scene }), [dispatch]);

    const handleCloseRoom = async () => {
        await closeRoom();
        navigate(PATHS.HOME);
    };

    if (room === undefined) return null;
    if (!room) return <Message title="Room closed">This room has ended. Head back to open a new one.</Message>;

    const game = getGame(room.gameId);
    const isStoryOn = room.phase === 'setup' && room.storyScene !== null;

    return (
        <main data-screen="host" className="flex h-dvh flex-col overflow-hidden">
            {room.phase === 'lobby' && (
                <Lobby room={room} onRemovePlayer={handleRemovePlayer} onCloseRoom={handleCloseRoom} />
            )}
            {room.phase === 'select' && <GameSelection room={room} onCloseRoom={handleCloseRoom} />}
            {room.phase === 'setup' && game && !isStoryOn && (
                <Setup room={room} game={game} onRemovePlayer={handleRemovePlayer} />
            )}
            {isStoryOn && game?.story && (
                <HowToPlay
                    story={game.story}
                    index={room.storyScene ?? 0}
                    gameName={game.name}
                    roomCode={room.code}
                    onSceneEnd={handleSceneEnd}
                />
            )}
            {room.phase === 'playing' && game && (
                <GameStage room={room} game={game} onGameAction={dispatchGameAction} />
            )}
            {room.phase === 'results' && <Results room={room} />}
        </main>
    );
};

export default HostPage;
