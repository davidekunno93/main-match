import type { ComponentType } from 'react';
import type { Player } from '@/room/types';
import type { SettingsSchema, SettingsValues } from './settings';

export type GameContext<TSettings> = {
    /** Fixed for the whole match: seats don't change during one. Check isConnected before waiting on someone. */
    players: Player[];
    settings: TSettings;
    /** The host's clock, in ms. Use it instead of Date.now() so logic stays testable. */
    now: number;
};

export type GameActionContext<TSettings> = GameContext<TSettings> & {
    /** Who sent the action. null means the host screen, e.g. a timer running out. */
    senderId: string | null;
};

export type HostViewProps<TSettings, TState, TAction> = {
    /** The full state, secrets included. This screen is visible to everyone, so be careful what you show. */
    state: TState;
    settings: TSettings;
    players: Player[];
    dispatch: (action: TAction) => void;
};

export type ControllerViewProps<TSettings, TPublic, TPrivate, TAction> = {
    /** What getPublicState returned. */
    state: TPublic;
    /** What getPrivateState returned for this player. */
    privateState: TPrivate;
    settings: TSettings;
    players: Player[];
    me: Player;
    dispatch: (action: TAction) => void;
};

/** One way to separate players who are level on points. */
export type Tiebreak = {
    /** Completes "ahead on …", e.g. "victory tokens". */
    label: string;
    /** By player id. Highest wins. */
    values: Record<string, number>;
};

export type StoryScene = {
    /** Unique within the story. */
    id: string;
    /** One or two short sentences. Shown under the scene, and on the leader's phone. */
    text: string;
    /** How long the scene stays up. Leave time to read the text and see the animation finish. */
    seconds: number;
};

export type StoryViewProps = { sceneId: string };

/** The rules told scene by scene, like a short video. The shell plays it on the TV when the leader asks. */
export type GameStory = {
    scenes: StoryScene[];
    /** Draws one scene, and is mounted afresh for each. CSS only, and lazy(). */
    View: ComponentType<StoryViewProps>;
};

export type GameDefinition<TSchema extends SettingsSchema, TState, TAction, TPublic, TPrivate> = {
    /** Matches the folder name. Stored in rooms, so don't rename it casually. */
    id: string;
    name: string;
    /** One or two words on the game card, e.g. "Bluffing". */
    category: string;
    /** Two sentences at most. Shown in game selection and on the setup screen. */
    howToPlay: string;
    /** Picture on the game card: an imported SVG, 240 by 240, in ink, bone, brass and ember only. */
    cardArt: string;
    /** Animated rules for the setup screen. CSS only, and lazy(). See the conventions. */
    RulesView: ComponentType;
    /** The longer explanation, for games that need one. */
    story?: GameStory;
    minPlayers: number;
    /** At most 8, which is how many masks there are. */
    maxPlayers: number;
    /** Drives the settings form. Use {} for a game with nothing to edit. */
    settings: TSchema;

    /** The full state stays on the host. It must be plain JSON. */
    createInitialState: (context: GameContext<SettingsValues<TSchema>>) => TState;
    /** Returns the next state, or the same reference to ignore the action. Runs on the host only. */
    reduce: (state: TState, action: TAction, context: GameActionContext<SettingsValues<TSchema>>) => TState;
    /** Once true, the shell moves the room to the results screen. */
    isOver: (state: TState) => boolean;
    /** Points by player id. Highest wins. */
    getScores: (state: TState) => Record<string, number>;
    /** Victory tokens by player id, for games that award them. Only for show: if they are worth points, include those in getScores. */
    getTokens?: (state: TState) => Record<string, number>;
    /** Tried in order when points are level. Players still level after them share the place. Without it, all ties are shared. */
    getTiebreaks?: (state: TState) => Tiebreak[];

    /** The part of the state every phone may see. Leave out roles, answers and anything else secret. */
    getPublicState: (state: TState) => TPublic;
    /** What only this player's phone may see. Return null if the game has no secrets. */
    getPrivateState: (state: TState, playerId: string) => TPrivate;

    /** Big screen. Wrap in lazy() so each game loads only when it is played. */
    HostView: ComponentType<HostViewProps<SettingsValues<TSchema>, TState, TAction>>;
    /** Phone. Also lazy(). */
    ControllerView: ComponentType<ControllerViewProps<SettingsValues<TSchema>, TPublic, TPrivate, TAction>>;
};

/** A game as the shell sees it: state and actions are opaque. */
export type RegisteredGame = GameDefinition<SettingsSchema, unknown, unknown, unknown, unknown>;

/** What game selection needs to show a card. Every game has it, and so do games that aren't built yet. */
export type CatalogEntry = Pick<RegisteredGame, 'id' | 'name' | 'category' | 'cardArt' | 'howToPlay'>;

/** Type-checks a game against its own types, then hides them so the registry can hold any game. */
export const defineGame = <TSchema extends SettingsSchema, TState, TAction, TPublic, TPrivate>(
    game: GameDefinition<TSchema, TState, TAction, TPublic, TPrivate>,
) => game as unknown as RegisteredGame;
