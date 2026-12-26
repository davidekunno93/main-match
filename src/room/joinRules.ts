import { getGame } from '@/games/registry';
import { getMask, MAX_ROOM_PLAYERS, type MaskId } from './masks';
import type { Player, PublicRoom } from './types';

type JoinableRoom = Pick<PublicRoom, 'phase' | 'gameId' | 'players'>;

export const MIN_NAME_LENGTH = 2;
export const MAX_NAME_LENGTH = 10;

export const cleanName = (name: string) => name.trim().replace(/\s+/g, ' ');

/** Players can come and go between matches, but not during one. */
export const canSeatsChange = (room: Pick<PublicRoom, 'phase'>) =>
    room.phase === 'lobby' || room.phase === 'select' || room.phase === 'setup';

/** Why the room is closed to newcomers, or null if there is space. */
export const getRoomClosedReason = (room: JoinableRoom) => {
    if (!canSeatsChange(room)) return 'A game is being played. You can join when it ends.';
    // Once a game is picked, a latecomer must not overfill it.
    const maxPlayers = getGame(room.gameId)?.maxPlayers ?? MAX_ROOM_PLAYERS;
    if (room.players.length >= maxPlayers) return `This room is full (${maxPlayers} players max).`;
    return null;
};

/** Why this name and mask can't join, or null if they can. The join button shows it; the host enforces it. */
export const getJoinError = (room: JoinableRoom, rawName: string, maskId: MaskId | null) => {
    const closedReason = getRoomClosedReason(room);
    if (closedReason) return closedReason;

    const name = cleanName(rawName);
    if (!name) return 'Enter your name';
    if (name.length < MIN_NAME_LENGTH) return `Use at least ${MIN_NAME_LENGTH} letters`;
    if (name.length > MAX_NAME_LENGTH) return `Use ${MAX_NAME_LENGTH} letters or fewer`;
    if (room.players.some((player) => player.name.toLowerCase() === name.toLowerCase())) {
        return 'That name is taken';
    }
    if (!maskId) return 'Pick a mask';
    if (room.players.some((player) => player.maskId === maskId)) {
        return `The ${getMask(maskId).name} is taken`;
    }
    return null;
};

/** Why these players can't play this game, or null if they can. Screens show it; the host enforces it. */
export const getUnavailableReason = (players: Player[], gameId: string) => {
    const game = getGame(gameId);
    if (!game) return 'Coming soon';
    if (players.length > game.maxPlayers) return `Up to ${game.maxPlayers} players`;
    const missing = game.minPlayers - players.filter((player) => player.isConnected).length;
    return missing > 0 ? `Needs ${missing} more ${missing === 1 ? 'player' : 'players'}` : null;
};
