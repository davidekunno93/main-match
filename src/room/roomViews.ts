import { getGame } from '@/games/registry';
import type { PublicRoom, Room } from './types';

/** One saved version of a room, split by who may read each part. */
export type RoomSnapshot = {
    /** Host only. */
    room: Room;
    /** Every phone. */
    publicRoom: PublicRoom;
    /** By device id. Each phone can read only its own entry. Empty outside a match. */
    privateStates: Record<string, unknown>;
};

export const createSnapshot = (room: Room): RoomSnapshot => {
    const game = getGame(room.gameId);
    const { gameState, ...shared } = room;
    if (!game || (room.phase !== 'playing' && room.phase !== 'results')) {
        return { room, publicRoom: { ...shared, publicState: null }, privateStates: {} };
    }
    return {
        room,
        publicRoom: { ...shared, publicState: game.getPublicState(gameState) },
        privateStates: Object.fromEntries(
            room.players.map((player) => [player.deviceId, game.getPrivateState(gameState, player.id)]),
        ),
    };
};
