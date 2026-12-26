import { CATALOG, getGame } from '@/games/registry';
import { getDefaultSettings, isValidSetting } from '@/games/settings';
import { canSeatsChange, cleanName, getJoinError, getUnavailableReason } from './joinRules';
import { isMaskId } from './masks';
import type { LeaderEvent, Player, Room, RoomEvent } from './types';

const LEADER_EVENT_TYPES: string[] = [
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
] satisfies LeaderEvent['type'][];

export const createInitialRoom = (code: string): Room => ({
    code,
    phase: 'lobby',
    players: [],
    leaderId: null,
    highlightedGameId: CATALOG[0]?.id ?? '',
    gameId: null,
    settings: {},
    storyScene: null,
    gameState: null,
    scores: null,
    tokens: null,
    tiebreaks: null,
});

const getFreePlayerId = (players: Player[]) => {
    let seat = 1;
    while (players.some((player) => player.id === `p${seat}`)) seat += 1;
    return `p${seat}`;
};

/** The longest-seated connected player, or failing that anyone at all. */
const getNextLeaderId = (players: Player[]) => (players.find((player) => player.isConnected) ?? players[0])?.id ?? null;

const removePlayer = (room: Room, playerId: string | undefined): Room => {
    if (!canSeatsChange(room) || !room.players.some((player) => player.id === playerId)) return room;
    const players = room.players.filter((player) => player.id !== playerId);
    // An empty room starts over, so the next people to arrive see the big QR code.
    if (players.length === 0) return createInitialRoom(room.code);
    return { ...room, players, leaderId: room.leaderId === playerId ? getNextLeaderId(players) : room.leaderId };
};

const goToScene = (room: Room, scene: number): Room => {
    const sceneCount = getGame(room.gameId)?.story?.scenes.length ?? 0;
    if (room.phase !== 'setup' || scene < 0) return room;
    return { ...room, storyScene: scene < sceneCount ? scene : null };
};

const applyGameAction = (room: Room, action: unknown, senderId: string | null, now: number): Room => {
    const game = getGame(room.gameId);
    if (!game || room.phase !== 'playing') return room;
    const { players, settings } = room;
    const gameState = game.reduce(room.gameState, action, { players, settings, senderId, now });
    if (gameState === room.gameState) return room;
    if (!game.isOver(gameState)) return { ...room, gameState };
    const tokens = game.getTokens?.(gameState) ?? null;
    const tiebreaks = game.getTiebreaks?.(gameState) ?? null;
    return { ...room, gameState, phase: 'results', scores: game.getScores(gameState), tokens, tiebreaks };
};

/** Every change to a room goes through here, on the host. Returns the same reference when nothing changed. */
export const roomReducer = (room: Room, event: RoomEvent, now: number): Room => {
    const { phase, players } = room;
    const sender = 'deviceId' in event ? players.find((player) => player.deviceId === event.deviceId) : undefined;
    if (LEADER_EVENT_TYPES.includes(event.type) && (!sender || sender.id !== room.leaderId)) return room;

    switch (event.type) {
        case 'join': {
            const { name, maskId, deviceId } = event;
            const isValid = typeof name === 'string' && isMaskId(maskId);
            if (sender || !isValid || getJoinError(room, name, maskId)) return room;
            const id = getFreePlayerId(players);
            const player: Player = { id, name: cleanName(name), maskId, deviceId, isConnected: true };
            return { ...room, players: [...players, player], leaderId: room.leaderId ?? id };
        }
        case 'claimSeat': {
            const seat = players.find((player) => player.id === event.playerId);
            // Only an empty seat can be claimed, so nobody can push out a connected player.
            if (sender || !seat || seat.isConnected) return room;
            const claimed = { ...seat, deviceId: event.deviceId, isConnected: true };
            return { ...room, players: players.map((player) => (player === seat ? claimed : player)) };
        }
        case 'leave':
            return removePlayer(room, sender?.id);
        case 'removePlayer':
            return removePlayer(room, event.playerId);
        case 'presenceChanged': {
            const isOnline = (player: Player) => event.deviceIds.includes(player.deviceId);
            if (players.every((player) => player.isConnected === isOnline(player))) return room;
            return { ...room, players: players.map((player) => ({ ...player, isConnected: isOnline(player) })) };
        }
        case 'passLeadership': {
            const leader = players.find((player) => player.id === room.leaderId);
            if (leader?.isConnected || !players.some((player) => player.isConnected)) return room;
            return { ...room, leaderId: getNextLeaderId(players) };
        }

        case 'handOver': {
            const next = players.find((player) => player.id === event.playerId);
            if (!next?.isConnected || next.id === room.leaderId) return room;
            return { ...room, leaderId: next.id };
        }

        case 'startChoosing':
            return phase === 'lobby' ? { ...room, phase: 'select' } : room;
        case 'moveHighlight': {
            if (phase !== 'select' || (event.step !== 1 && event.step !== -1)) return room;
            const current = CATALOG.findIndex((entry) => entry.id === room.highlightedGameId);
            const next = CATALOG[current + event.step];
            return next ? { ...room, highlightedGameId: next.id } : room;
        }
        case 'pickGame': {
            const game = getGame(event.gameId);
            if (phase !== 'select' || !game || getUnavailableReason(players, game.id)) return room;
            const settings = getDefaultSettings(game.settings);
            return { ...room, phase: 'setup', gameId: game.id, highlightedGameId: game.id, settings };
        }
        case 'changeSetting': {
            const field = getGame(room.gameId)?.settings[event.key];
            if (phase !== 'setup' || !field || !isValidSetting(field, event.value)) return room;
            return { ...room, settings: { ...room.settings, [event.key]: event.value } };
        }
        case 'openStory':
            return room.storyScene === null ? goToScene(room, 0) : room;
        case 'moveStory':
            if (room.storyScene === null || (event.step !== 1 && event.step !== -1)) return room;
            return goToScene(room, room.storyScene + event.step);
        case 'storySceneEnded':
            return room.storyScene === event.scene ? goToScene(room, event.scene + 1) : room;
        case 'closeStory':
            return room.storyScene === null ? room : { ...room, storyScene: null };
        case 'startGame': {
            const game = getGame(room.gameId);
            // Checked again, because someone may have left since the game was picked.
            if (phase !== 'setup' || !game || getUnavailableReason(players, game.id)) return room;
            const gameState = game.createInitialState({ players, settings: room.settings, now });
            return { ...room, phase: 'playing', storyScene: null, gameState };
        }
        case 'returnToSetup':
            if (phase !== 'playing' && phase !== 'results') return room;
            return { ...room, phase: 'setup', gameState: null, scores: null, tokens: null, tiebreaks: null };
        case 'returnToSelect':
            if (phase !== 'setup' && phase !== 'results') return room;
            return {
                ...room,
                phase: 'select',
                gameId: null,
                settings: {},
                storyScene: null,
                gameState: null,
                scores: null,
                tokens: null,
                tiebreaks: null,
            };

        case 'playerAction':
            return sender ? applyGameAction(room, event.action, sender.id, now) : room;
        case 'hostAction':
            return applyGameAction(room, event.action, null, now);
    }
};
