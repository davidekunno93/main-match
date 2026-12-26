import { initializeApp, type FirebaseOptions } from 'firebase/app';
import {
    browserLocalPersistence,
    browserSessionPersistence,
    connectAuthEmulator,
    initializeAuth,
    signInAnonymously,
} from 'firebase/auth';
import {
    child,
    connectDatabaseEmulator,
    get,
    getDatabase,
    onChildAdded,
    onDisconnect,
    onValue,
    push,
    ref,
    remove,
    serverTimestamp,
    set,
    update,
    type DatabaseReference,
} from 'firebase/database';
import type { RoomSnapshot } from '../roomViews';
import type { PhoneEvent, PublicRoom, Room } from '../types';
import type { RoomTransport, Unsubscribe } from './types';

/** Keep in sync with database.rules.json, which lets old room codes be reused after this long. */
const ROOM_LIFETIME_MS = 24 * 60 * 60 * 1000;

/** State is stored as JSON text, because the database drops nulls and empty arrays. */
const serialize = ({ room, publicRoom, privateStates }: RoomSnapshot) => ({
    host: JSON.stringify(room),
    public: JSON.stringify(publicRoom),
    private: Object.fromEntries(Object.entries(privateStates).map(([id, state]) => [id, JSON.stringify(state)])),
});

export const createFirebaseTransport = (config: FirebaseOptions, useEmulator: boolean): RoomTransport => {
    const app = initializeApp(config);
    const auth = initializeAuth(app, {
        // Phones keep their identity after closing the tab. In development each tab acts as its own phone.
        persistence: import.meta.env.DEV ? browserSessionPersistence : browserLocalPersistence,
    });
    const database = getDatabase(app);
    if (useEmulator) {
        connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
        connectDatabaseEmulator(database, '127.0.0.1', 9000);
    }

    const roomRef = (code: string) => ref(database, `rooms/${code}`);

    let signingIn: Promise<string> | undefined;
    /**
     * Anonymous sign-in: invisible to players, but it lets the database rules tell devices apart. Calls made
     * together share one sign-in, or a new device would get two ids and be refused under the first.
     */
    const getDeviceId = () => {
        const signIn = async () => {
            await auth.authStateReady();
            return (auth.currentUser ?? (await signInAnonymously(auth)).user).uid;
        };
        signingIn ??= signIn().finally(() => {
            signingIn = undefined;
        });
        return signingIn;
    };

    /**
     * Marks this device as present under parent. The server clears the mark if the connection drops, and it is
     * set again on every reconnect. Each connection has its own key, so a second tab closing doesn't matter.
     */
    const trackPresence = (
        parent: DatabaseReference,
        onOnline: (isOnline: boolean) => void,
        onError: (error: Error) => void,
    ): Unsubscribe => {
        const connection = push(parent);
        let isStopped = false;
        const stopListening = onValue(ref(database, '.info/connected'), async (snapshot) => {
            const isOnline = snapshot.val() === true;
            onOnline(isOnline);
            if (!isOnline) return;
            try {
                await onDisconnect(connection).remove();
                // Stopping while the line above was pending must not leave a mark that nothing clears.
                if (!isStopped) await set(connection, true);
            } catch (error) {
                onError(error as Error);
            }
        });
        return () => {
            isStopped = true;
            stopListening();
            void onDisconnect(connection).cancel();
            // Fails if the room has been closed, and then there is nothing to clear.
            remove(connection).catch(() => {});
        };
    };

    return {
        isLocalOnly: false,
        getDeviceId,

        createRoom: async (snapshot) => {
            const hostId = await getDeviceId();
            const room = roomRef(snapshot.room.code);
            const createdAt = (await get(child(room, 'createdAt'))).val() as number | null;
            if (createdAt !== null && createdAt > Date.now() - ROOM_LIFETIME_MS) return false;
            await set(room, { hostId, createdAt: serverTimestamp(), ...serialize(snapshot) });
            return true;
        },

        loadRoom: async (code) => {
            const deviceId = await getDeviceId();
            const hostId = (await get(child(roomRef(code), 'hostId'))).val() as string | null;
            if (hostId !== deviceId) return null;
            const stored = (await get(child(roomRef(code), 'host'))).val() as string | null;
            return stored ? (JSON.parse(stored) as Room) : null;
        },

        saveRoom: (snapshot) => update(roomRef(snapshot.room.code), serialize(snapshot)),
        closeRoom: (code) => remove(roomRef(code)),

        connectHost: (code, { onEvent, onPresence, onError }) => {
            const room = roomRef(code);
            // A phone that drops before its event is confirmed sends it again under the same key.
            const handledEvents = new Set<string>();
            const unsubscribes = [
                trackPresence(child(room, 'hostConnections'), () => {}, onError),
                onValue(
                    child(room, 'presence'),
                    (snapshot) => onPresence(Object.keys((snapshot.val() as object | null) ?? {})),
                    onError,
                ),
                onChildAdded(
                    child(room, 'events'),
                    (snapshot) => {
                        const { deviceId, event } = snapshot.val() as { deviceId: string; event: string };
                        // Removed first, so an event that breaks a game can't break it again after a refresh.
                        remove(snapshot.ref).catch(onError);
                        if (!snapshot.key || handledEvents.has(snapshot.key)) return;
                        handledEvents.add(snapshot.key);
                        onEvent(JSON.parse(event) as PhoneEvent, deviceId);
                    },
                    onError,
                ),
            ];
            return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
        },

        connectPlayer: (code, deviceId, { onRoom, onPrivateState, onHostOnline, onOnline, onError }) => {
            const room = roomRef(code);
            let stopPresence: Unsubscribe | undefined;
            const unsubscribes = [
                onValue(
                    child(room, 'public'),
                    (snapshot) => {
                        const stored = snapshot.val() as string | null;
                        // The rules only allow presence in rooms that exist. If the room closes at the wrong
                        // moment this can be refused, but then onRoom(null) tells the player.
                        if (stored) {
                            stopPresence ??= trackPresence(child(room, `presence/${deviceId}`), onOnline, () => {});
                        } else {
                            stopPresence?.();
                            stopPresence = undefined;
                        }
                        onRoom(stored ? (JSON.parse(stored) as PublicRoom) : null);
                    },
                    onError,
                ),
                onValue(
                    child(room, `private/${deviceId}`),
                    (snapshot) => {
                        const stored = snapshot.val() as string | null;
                        onPrivateState(stored === null ? undefined : JSON.parse(stored));
                    },
                    onError,
                ),
                onValue(child(room, 'hostConnections'), (snapshot) => onHostOnline(snapshot.exists()), onError),
            ];
            return () => {
                unsubscribes.forEach((unsubscribe) => unsubscribe());
                stopPresence?.();
            };
        },

        sendEvent: (code, deviceId, event) =>
            set(push(child(roomRef(code), 'events')), { deviceId, event: JSON.stringify(event) }),
    };
};
