import type { SettingValue } from '@/games/settings';
import type { Tiebreak } from '@/games/types';
import type { MaskId } from './masks';

export type Player = {
    /** The seat. Fixed while the player is in the room, so game state can safely be keyed by it. */
    id: string;
    name: string;
    /** Their animal and colour. Unique in the room. */
    maskId: MaskId;
    /** The phone currently in this seat. Changes if the player comes back on another device. */
    deviceId: string;
    isConnected: boolean;
};

/**
 * lobby: people join. select: the leader chooses a game. setup: its rules and settings.
 * After a match the room goes back to setup or select, never to the lobby.
 */
export type RoomPhase = 'lobby' | 'select' | 'setup' | 'playing' | 'results';

/** The full room. Only the host has this, because gameState can hold secrets. */
export type Room = {
    code: string;
    phase: RoomPhase;
    /** In the order they joined. */
    players: Player[];
    /** The player in control, shown to people as the "Main player". null while the room is empty. */
    leaderId: string | null;
    /** The card the leader is looking at in game selection. Kept between games. */
    highlightedGameId: string;
    /** The picked game. null in the lobby and in game selection. */
    gameId: string | null;
    settings: Record<string, SettingValue>;
    /** The scene of the game's story that is on the TV. null when it isn't playing. Only set during setup. */
    storyScene: number | null;
    /** Owned by the current game. Only set while playing and in the results. */
    gameState: unknown;
    /** Points by player id. Only set in the results phase. */
    scores: Record<string, number> | null;
    /** Victory tokens by player id. null outside the results phase, or if the game doesn't award them. */
    tokens: Record<string, number> | null;
    /** Separates players who are level on points. null outside the results phase, or if the game shares its ties. */
    tiebreaks: Tiebreak[] | null;
};

/** What every phone can see. */
export type PublicRoom = Omit<Room, 'gameState'> & { publicState: unknown };

/** Any phone may send these. */
export type PlayerEvent =
    | { type: 'join'; name: string; maskId: MaskId }
    | { type: 'leave' }
    /** Take over the seat of a player who has dropped out, e.g. after a phone died. */
    | { type: 'claimSeat'; playerId: string }
    | { type: 'playerAction'; action: unknown };

/** Only the leader's phone may send these. The reducer checks. */
export type LeaderEvent =
    | { type: 'startChoosing' }
    /** Relative, so quick presses all count even when the connection is slow. */
    | { type: 'moveHighlight'; step: 1 | -1 }
    | { type: 'pickGame'; gameId: string }
    | { type: 'changeSetting'; key: string; value: SettingValue }
    | { type: 'openStory' }
    /** Moving past the last scene closes the story. */
    | { type: 'moveStory'; step: 1 | -1 }
    | { type: 'closeStory' }
    | { type: 'startGame' }
    /** Makes someone else the leader. */
    | { type: 'handOver'; playerId: string }
    /** Ends a match early, or plays again after one. */
    | { type: 'returnToSetup' }
    | { type: 'returnToSelect' };

/** Everything that travels over the transport, which adds the device it came from. */
export type PhoneEvent = PlayerEvent | LeaderEvent;

/** Raised on the host screen only. Never accepted from phones. */
export type HostEvent =
    | { type: 'removePlayer'; playerId: string }
    | { type: 'hostAction'; action: unknown }
    /** Names the scene, so a timer that fires late can't skip the next one. */
    | { type: 'storySceneEnded'; scene: number }
    | { type: 'presenceChanged'; deviceIds: string[] }
    /** The leader has been gone too long. */
    | { type: 'passLeadership' };

export type RoomEvent = (PhoneEvent & { deviceId: string }) | HostEvent;
