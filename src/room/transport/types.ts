import type { RoomSnapshot } from '../roomViews';
import type { PhoneEvent, PublicRoom, Room } from '../types';

export type Unsubscribe = () => void;

export type HostHandlers = {
    /** Each event arrives once, in the order its phone sent it. */
    onEvent: (event: PhoneEvent, deviceId: string) => void;
    /** Every device with the playlink open right now. */
    onPresence: (deviceIds: string[]) => void;
    onError: (error: Error) => void;
};

export type PlayerHandlers = {
    /** null means there is no such room. */
    onRoom: (room: PublicRoom | null) => void;
    /** undefined means the host hasn't sent any, which is always the case outside a match. */
    onPrivateState: (state: unknown) => void;
    onHostOnline: (isOnline: boolean) => void;
    /** Whether this phone itself is connected. */
    onOnline: (isOnline: boolean) => void;
    onError: (error: Error) => void;
};

/**
 * How the host screen and the phones reach each other. Nothing outside this folder may know which
 * backend is in use.
 */
export type RoomTransport = {
    /** True if only tabs of this browser can join. */
    isLocalOnly: boolean;
    /** Identifies this device, and stays the same after a refresh. */
    getDeviceId: () => Promise<string>;

    /** Resolves to false if the room code is taken. */
    createRoom: (snapshot: RoomSnapshot) => Promise<boolean>;
    /** The full room, or null if it doesn't exist or another device hosts it. */
    loadRoom: (code: string) => Promise<Room | null>;
    saveRoom: (snapshot: RoomSnapshot) => Promise<void>;
    closeRoom: (code: string) => Promise<void>;
    /** Listens to phones and shows the host as online until unsubscribed. */
    connectHost: (code: string, handlers: HostHandlers) => Unsubscribe;

    /** Follows the room and shows this phone as present until unsubscribed. */
    connectPlayer: (code: string, deviceId: string, handlers: PlayerHandlers) => Unsubscribe;
    sendEvent: (code: string, deviceId: string, event: PhoneEvent) => Promise<void>;
};
