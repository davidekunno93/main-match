import type { RoomSnapshot } from '../roomViews';
import type { PhoneEvent } from '../types';
import type { RoomTransport, Unsubscribe } from './types';

type EventMessage = { deviceId: string; event: PhoneEvent };

const DEVICE_ID_KEY = 'main-match:device-id';
const PRESENCE_POLL_MS = 1000;

const roomKey = (code: string) => `main-match:room:${code}`;
const channelName = (code: string) => `main-match:events:${code}`;
const hostLockName = (code: string) => `main-match:host:${code}`;
const playerLockPrefix = (code: string) => `main-match:player:${code}:`;

const readSnapshot = (code: string): RoomSnapshot | null => {
    const stored = localStorage.getItem(roomKey(code));
    return stored ? (JSON.parse(stored) as RoomSnapshot) : null;
};

const writeSnapshot = (snapshot: RoomSnapshot) =>
    localStorage.setItem(roomKey(snapshot.room.code), JSON.stringify(snapshot));

/** Presence uses Web Locks, because the browser releases a tab's locks however the tab goes away. */
const holdLock = (name: string): Unsubscribe => {
    const controller = new AbortController();
    const { signal } = controller;
    const untilAborted = () => new Promise<void>((resolve) => signal.addEventListener('abort', () => resolve()));
    // Rejects if aborted before the lock is granted, which is fine.
    navigator.locks.request(name, { mode: 'shared', signal }, untilAborted).catch(() => {});
    return () => controller.abort();
};

const watchLocks = (onLocks: (names: string[]) => void): Unsubscribe => {
    const check = async () => {
        const { held = [] } = await navigator.locks.query();
        onLocks(held.flatMap((lock) => lock.name ?? []));
    };
    const poll = setInterval(check, PRESENCE_POLL_MS);
    return () => clearInterval(poll);
};

/**
 * Development transport, used when Firebase isn't configured. It links tabs of one browser with no
 * server, so real phones can't join.
 */
export const localTransport: RoomTransport = {
    isLocalOnly: true,

    // sessionStorage, so each tab acts as its own phone.
    getDeviceId: async () => {
        const deviceId = sessionStorage.getItem(DEVICE_ID_KEY) ?? crypto.randomUUID();
        sessionStorage.setItem(DEVICE_ID_KEY, deviceId);
        return deviceId;
    },

    createRoom: async (snapshot) => {
        if (readSnapshot(snapshot.room.code)) return false;
        writeSnapshot(snapshot);
        return true;
    },
    loadRoom: async (code) => readSnapshot(code)?.room ?? null,
    saveRoom: async (snapshot) => writeSnapshot(snapshot),
    closeRoom: async (code) => localStorage.removeItem(roomKey(code)),

    connectHost: (code, { onEvent, onPresence }) => {
        const releaseLock = holdLock(hostLockName(code));
        const channel = new BroadcastChannel(channelName(code));
        channel.onmessage = ({ data }: MessageEvent<EventMessage>) => onEvent(data.event, data.deviceId);
        const prefix = playerLockPrefix(code);
        const stopWatching = watchLocks((names) =>
            onPresence(names.filter((name) => name.startsWith(prefix)).map((name) => name.slice(prefix.length))),
        );
        return () => {
            releaseLock();
            channel.close();
            stopWatching();
        };
    },

    connectPlayer: (code, deviceId, { onRoom, onPrivateState, onHostOnline }) => {
        const emit = () => {
            const snapshot = readSnapshot(code);
            onRoom(snapshot?.publicRoom ?? null);
            onPrivateState(snapshot?.privateStates[deviceId]);
        };
        const handleStorage = (e: StorageEvent) => {
            if (e.key === roomKey(code) || e.key === null) emit();
        };
        window.addEventListener('storage', handleStorage);
        const releaseLock = holdLock(`${playerLockPrefix(code)}${deviceId}`);
        const stopWatching = watchLocks((names) => onHostOnline(names.includes(hostLockName(code))));
        emit();
        return () => {
            window.removeEventListener('storage', handleStorage);
            releaseLock();
            stopWatching();
        };
    },

    sendEvent: async (code, deviceId, event) => {
        const channel = new BroadcastChannel(channelName(code));
        channel.postMessage({ deviceId, event } satisfies EventMessage);
        channel.close();
    },
};
