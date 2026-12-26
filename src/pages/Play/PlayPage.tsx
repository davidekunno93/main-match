import { Suspense, useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import Message from '@/components/Message';
import { getCatalogEntry, getGame } from '@/games/registry';
import { canSeatsChange, getRoomClosedReason } from '@/room/joinRules';
import { usePlayerRoom } from '@/room/usePlayerRoom';
import EndGameButton from './EndGameButton';
import HandOver from './HandOver';
import JoinForm from './JoinForm';
import LeaderLobby from './LeaderLobby';
import LeaderSelect from './LeaderSelect';
import LeaderSetup from './LeaderSetup';
import LeaderStory from './LeaderStory';
import OutdatedNotice from './OutdatedNotice';
import PhoneHeader from './PhoneHeader';
import ReclaimSeat from './ReclaimSeat';
import ResultView from './ResultView';
import { useConfirmLeave } from './useConfirmLeave';
import { useWakeLock } from './useWakeLock';
import WaitingView from './WaitingView';

/** A player's phone. The room's phase, and whether this player leads, decide what is on it. */
const PlayPage = () => {
    const { roomCode = '' } = useParams();
    const code = roomCode.toUpperCase();
    const { room, me, leader, privateState, isOnline, isHostOnline, send, dispatchGameAction } = usePlayerRoom(code);
    const [isHandingOver, setIsHandingOver] = useState(false);
    useWakeLock();

    const getLeaveWarning = () => {
        if (!me || !room) return "You haven't sat down yet. You can come back with the room code.";
        if (!canSeatsChange(room)) return 'Your seat is kept for now. You can come back with the room code.';
        return 'You give up your seat and your mask.';
    };
    const canJoin = room ? getRoomClosedReason(room) === null : false;
    const isSeated = me !== undefined;
    const askToLeave = useConfirmLeave({
        isInRoom: isSeated || canJoin,
        warning: getLeaveWarning(),
        // During a match the host ignores this and keeps the seat.
        onLeave: useCallback(() => {
            if (isSeated) send({ type: 'leave' });
        }, [isSeated, send]),
    });

    if (room === undefined) return null;
    if (!room) return <Message title="No room here">Room {code} isn't open. Check the code on the TV.</Message>;

    const game = getGame(room.gameId);
    const isOutdated = !getCatalogEntry(room.highlightedGameId) || (room.gameId !== null && !game);
    const isLeader = me !== undefined && me.id === room.leaderId;
    const closedReason = getRoomClosedReason(room);
    const emptySeats = room.players.filter((player) => !player.isConnected);

    const getConnectionNotice = () => {
        if (!isOnline) return "You're offline. Reconnecting…";
        return isHostOnline ? null : 'The TV lost connection. Waiting for it to come back…';
    };

    const renderNewcomer = () => {
        if (closedReason && emptySeats.length === 0)
            return <h1 className="my-auto text-3xl font-bold">{closedReason}</h1>;
        return (
            <>
                {closedReason ? (
                    <p className="text-xl leading-snug">{closedReason}</p>
                ) : (
                    <JoinForm room={room} onJoin={(name, maskId) => send({ type: 'join', name, maskId })} />
                )}
                {emptySeats.length > 0 && (
                    <ReclaimSeat seats={emptySeats} onClaim={(playerId) => send({ type: 'claimSeat', playerId })} />
                )}
            </>
        );
    };

    const renderPlayer = () => {
        if (!me) return null;
        if (isOutdated) return <OutdatedNotice />;
        if (room.phase === 'playing') {
            // The private state can land a moment after the room, so wait for both.
            if (!game || privateState === undefined) return null;
            return (
                <>
                    <Suspense>
                        <game.ControllerView
                            state={room.publicState}
                            privateState={privateState}
                            settings={room.settings}
                            players={room.players}
                            me={me}
                            dispatch={dispatchGameAction}
                        />
                    </Suspense>
                    {isLeader && <EndGameButton onEnd={() => send({ type: 'returnToSetup' })} />}
                </>
            );
        }
        if (room.phase === 'results') {
            return (
                <ResultView
                    room={room}
                    me={me}
                    leader={leader}
                    onPlayAgain={() => send({ type: 'returnToSetup' })}
                    onChooseAnother={() => send({ type: 'returnToSelect' })}
                />
            );
        }

        if (!isLeader) return leader && <WaitingView room={room} me={me} leader={leader} onLeave={askToLeave} />;
        if (isHandingOver) {
            return (
                <HandOver
                    players={room.players.filter((player) => player.isConnected && player.id !== me.id)}
                    onHandOver={(playerId) => {
                        send({ type: 'handOver', playerId });
                        setIsHandingOver(false);
                    }}
                    onCancel={() => setIsHandingOver(false)}
                />
            );
        }
        if (room.phase === 'lobby') {
            return (
                <LeaderLobby
                    room={room}
                    onStartChoosing={() => send({ type: 'startChoosing' })}
                    onHandOver={() => setIsHandingOver(true)}
                    onLeave={askToLeave}
                />
            );
        }
        if (room.phase === 'select') {
            return (
                <LeaderSelect
                    room={room}
                    onMove={(step) => send({ type: 'moveHighlight', step })}
                    onPick={(gameId) => send({ type: 'pickGame', gameId })}
                    onHandOver={() => setIsHandingOver(true)}
                />
            );
        }
        if (game?.story && room.storyScene !== null) {
            return (
                <LeaderStory
                    scenes={game.story.scenes}
                    index={room.storyScene}
                    onMove={(step) => send({ type: 'moveStory', step })}
                    onClose={() => send({ type: 'closeStory' })}
                />
            );
        }
        return (
            game && (
                <LeaderSetup
                    room={room}
                    game={game}
                    onChangeSetting={(key, value) => send({ type: 'changeSetting', key, value })}
                    onShowStory={() => send({ type: 'openStory' })}
                    onStart={() => send({ type: 'startGame' })}
                    onBack={() => send({ type: 'returnToSelect' })}
                />
            )
        );
    };

    return (
        <main className="mx-auto flex min-h-dvh max-w-lg flex-col gap-4.5 px-6 pt-10 pb-6">
            {me && <PhoneHeader me={me} isLeader={isLeader} />}
            <p role="status" className="text-xl leading-snug font-semibold text-ember-lit empty:hidden">
                {getConnectionNotice()}
            </p>
            {me ? renderPlayer() : renderNewcomer()}
        </main>
    );
};

export default PlayPage;
