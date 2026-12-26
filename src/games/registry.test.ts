import { describe, expect, it } from 'vitest';
import { MASKS, MAX_ROOM_PLAYERS } from '@/room/masks';
import type { Player } from '@/room/types';
import { CATALOG, GAMES } from './registry';
import { getDefaultSettings, isValidSetting } from './settings';

const makePlayers = (count: number): Player[] =>
    Array.from({ length: count }, (_, i) => ({
        id: `p${i + 1}`,
        name: `Player ${i + 1}`,
        maskId: MASKS[i % MASKS.length]!.id,
        deviceId: `d${i}`,
        isConnected: true,
    }));

it('has unique game ids', () => {
    expect(new Set(CATALOG.map((entry) => entry.id)).size).toBe(CATALOG.length);
});

describe.each(GAMES)('$name follows the game contract', (game) => {
    it('has a sensible player range', () => {
        expect(game.minPlayers).toBeGreaterThanOrEqual(1);
        expect(game.maxPlayers).toBeGreaterThanOrEqual(game.minPlayers);
        expect(game.maxPlayers).toBeLessThanOrEqual(MAX_ROOM_PLAYERS);
    });

    it('has valid default settings', () => {
        Object.values(game.settings).forEach((field) => expect(isValidSetting(field, field.default)).toBe(true));
    });

    it('has a story that can be read in time', () => {
        const scenes = game.story?.scenes ?? [];
        expect(new Set(scenes.map((scene) => scene.id)).size).toBe(scenes.length);
        // Three words a second is a comfortable pace from across a room.
        scenes.forEach(({ text, seconds }) => expect(seconds).toBeGreaterThanOrEqual(text.split(' ').length / 3));
    });

    it.each([game.minPlayers, game.maxPlayers])(
        'starts with %i players, and everything it shares is JSON-safe',
        (count) => {
            const state = game.createInitialState({
                players: makePlayers(count),
                settings: getDefaultSettings(game.settings),
                now: 0,
            });
            const shared = [
                state,
                game.getPublicState(state),
                ...['p1', 'p2'].map((id) => game.getPrivateState(state, id)),
            ];
            shared.forEach((value) => expect(JSON.parse(JSON.stringify(value))).toStrictEqual(value));
            expect(game.isOver(state)).toBe(false);
        },
    );
});
