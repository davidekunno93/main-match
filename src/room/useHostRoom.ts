import { useCallback, useEffect, useRef, useState } from 'react';
import { roomReducer } from './roomReducer';
import { createSnapshot } from './roomViews';
import { transport } from './transport';
import type { Unsubscribe } from './transport/types';
import type { HostEvent, PhoneEvent, Room, RoomEvent } from './types';

const PHONE_EVENT_TYPES: PhoneEvent['type'][] = [
    'join',
    'leave',
    'claimSeat',
    'playerAction',
    'startChoosing',
    'moveHighlight',
    'pickGame',
    'changeSetting',
    'openStory',
    'moveStory',
    'closeStory',
    'startGame',
    'handOver',
    'returnToSetup',
    'returnToSelect',
];

/** Long enough that a brief drop doesn't move control to someone else. */
const LEADER_GRACE_MS = 10_000;

/**
 * Runs a room from the big screen. This tab is the authority: it applies every event and saves the result.
 * room is undefined while loading and null if there is no such room, or this device isn't its host.
 */
export const useHostRoom = (code: string) => {
    const [room, setRoom] = useState<Room | null>();
    const [error, setError] = useState<Error>();
    // The ref holds the latest room, so events arriving between renders never build on a stale one.
    const roomRef = useRef<Room | null>(null);
    const disconnectRef = useRef<Unsubscribe>(undefined);

    const applyEvent = useCallback((event: RoomEvent) => {
        const current = roomRef.current;
        if (!current) return;
        const next = roomReducer(current, event, Date.now());
        if (next === current) return;
        roomRef.current = next;
        setRoom(next);
        transport.saveRoom(createSnapshot(next)).catch(setError);
    }, []);

    useEffect(() => {
        let isActive = true;

        const connect = async () => {
            const loaded = await transport.loadRoom(code);
            if (!isActive) return;
            roomRef.current = loaded;
            setRoom(loaded);
            if (!loaded) return;
            // Only after loading: events are used up as they arrive, so there must be a room to apply them to.
            disconnectRef.current = transport.connectHost(code, {
                onEvent: (event, deviceId) => {
                    // Phones must not be able to raise host events.
                    if (PHONE_EVENT_TYPES.includes(event.type)) applyEvent({ ...event, deviceId });
                },
                onPresence: (deviceIds) => applyEvent({ type: 'presenceChanged', deviceIds }),
                onError: setError,
            });
        };
        connect().catch(setError);

        return () => {
            isActive = false;
            disconnectRef.current?.();
            disconnectRef.current = undefined;
        };
    }, [code, applyEvent]);

    const isLeaderGone = room?.players.some((player) => player.id === room.leaderId && !player.isConnected) ?? false;
    const hasSuccessor = room?.players.some((player) => player.isConnected) ?? false;
    useEffect(() => {
        if (!isLeaderGone || !hasSuccessor) return;
        const timer = setTimeout(() => applyEvent({ type: 'passLeadership' }), LEADER_GRACE_MS);
        return () => clearTimeout(timer);
    }, [isLeaderGone, hasSuccessor, applyEvent]);

    // Handled by the router's error page.
    if (error) throw error;

    const dispatch: (event: HostEvent) => void = applyEvent;
    const dispatchGameAction = useCallback(
        (action: unknown) => applyEvent({ type: 'hostAction', action }),
        [applyEvent],
    );
    const closeRoom = useCallback(async () => {
        roomRef.current = null;
        // Before closing: losing the room under an open listener counts as an error.
        disconnectRef.current?.();
        disconnectRef.current = undefined;
        await transport.closeRoom(code);
    }, [code]);

    return { room, dispatch, dispatchGameAction, closeRoom };
};
