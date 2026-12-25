import { useCallback, useEffect, useState } from 'react';
import { transport } from './transport';
import type { Unsubscribe } from './transport/types';
import type { PhoneEvent, PublicRoom } from './types';

/** A phone's view of a room. room is undefined while loading and null if there is no such room. */
export const usePlayerRoom = (code: string) => {
    const [room, setRoom] = useState<PublicRoom | null>();
    const [privateState, setPrivateState] = useState<unknown>();
    const [deviceId, setDeviceId] = useState<string>();
    const [isOnline, setIsOnline] = useState(true);
    const [isHostOnline, setIsHostOnline] = useState(true);
    const [error, setError] = useState<Error>();

    useEffect(() => {
        let isActive = true;
        let disconnect: Unsubscribe | undefined;

        const connect = async () => {
            const id = await transport.getDeviceId();
            if (!isActive) return;
            setDeviceId(id);
            disconnect = transport.connectPlayer(code, id, {
                onRoom: setRoom,
                onPrivateState: setPrivateState,
                onOnline: setIsOnline,
                onHostOnline: setIsHostOnline,
                onError: setError,
            });
        };
        connect().catch(setError);

        return () => {
            isActive = false;
            disconnect?.();
        };
    }, [code]);

    // Handled by the router's error page.
    if (error) throw error;

    const send = useCallback(
        (event: PhoneEvent) => {
            if (deviceId) transport.sendEvent(code, deviceId, event).catch(setError);
        },
        [code, deviceId],
    );
    const dispatchGameAction = useCallback((action: unknown) => send({ type: 'playerAction', action }), [send]);

    const me = room?.players.find((player) => player.deviceId === deviceId);
    const leader = room?.players.find((player) => player.id === room.leaderId);
    return { room, me, leader, privateState, isOnline, isHostOnline, send, dispatchGameAction };
};
