import { expect, it, vi } from 'vitest';
import { defineGame } from '@/games/types';
import { MASKS } from './masks';
import { createInitialRoom, roomReducer } from './roomReducer';
import { createSnapshot } from './roomViews';
import type { LeaderEvent, Room, RoomEvent } from './types';

// Tiny fake games, so these tests don't depend on which real games exist.
const fake = vi.hoisted(() => ({ games: [] as { id: string }[], catalog: [] as { id: string }[] }));
vi.mock('@/games/registry', () => ({
    CATALOG: fake.catalog,
    getGame: (id: string) => fake.games.find((game) => game.id === id),
}));

const makeGame = (id: string, maxPlayers: number) =>
    defineGame({
        id,
        name: id,
        category: '',
        howToPlay: '',
        cardArt: '',
        RulesView: () => null,
        story: { scenes: ['one', 'two'].map((scene) => ({ id: scene, text: scene, seconds: 1 })), View: () => null },
        minPlayers: 2,
        maxPlayers,
        settings: { target: { type: 'number', label: 'Target', default: 1, min: 1, max: 5, step: 1 } },
        createInitialState: () => ({ spyId: 'p1', winnerId: null as string | null }),
        reduce: (state, action: 'win' | 'noop', { senderId }) =>
            action === 'win' ? { ...state, winnerId: senderId } : state,
        isOver: (state) => state.winnerId !== null,
        getScores: (state) => ({ [String(state.winnerId)]: 1 }),
        getPublicState: ({ winnerId }) => ({ winnerId }),
        getPrivateState: (state, playerId) => ({ isSpy: state.spyId === playerId }),
        HostView: () => null,
        ControllerView: () => null,
    });
fake.games.push(makeGame('small', 2), makeGame('big', 8));
fake.catalog.push({ id: 'unbuilt' }, ...fake.games);

const run = (events: RoomEvent[], from: Room = createInitialRoom('BCDF')) =>
    events.reduce((room, event) => roomReducer(room, event, 0), from);
/** Device "a" joins first and wears the first mask, "b" the second, and so on. */
const join = (
    deviceId: string,
    name = `${deviceId}${deviceId}`,
    maskId = MASKS['abcdefgh'.indexOf(deviceId)]!.id,
): RoomEvent => ({
    type: 'join',
    deviceId,
    name,
    maskId,
});
const lead = (event: LeaderEvent, deviceId = 'a'): RoomEvent => ({ ...event, deviceId });
const online = (...deviceIds: string[]): RoomEvent => ({ type: 'presenceChanged', deviceIds });
const names = (room: Room) => room.players.map((player) => player.name);

const lobby = run([join('a'), join('b')]);
const select = run([lead({ type: 'startChoosing' })], lobby);
const setup = run([lead({ type: 'pickGame', gameId: 'small' })], select);
const playing = run([lead({ type: 'startGame' })], setup);
const results = run([{ type: 'playerAction', deviceId: 'a', action: 'win' }], playing);

it('walks through every phase, and back without returning to the lobby', () => {
    expect([lobby, select, setup, playing, results].map((room) => room.phase)).toEqual([
        'lobby',
        'select',
        'setup',
        'playing',
        'results',
    ]);
    expect(results.scores).toEqual({ p1: 1 });
    expect(run([lead({ type: 'returnToSetup' })], results)).toEqual(setup);
    expect(run([lead({ type: 'returnToSetup' })], playing)).toEqual(setup);
    expect(run([lead({ type: 'returnToSelect' })], results)).toMatchObject({
        phase: 'select',
        gameId: null,
        gameState: null,
        players: lobby.players,
    });
});

it('seats 8 players at most', () => {
    const full = run([...'abcdefgh'].map((device) => join(device)));
    expect(full.players).toHaveLength(8);
    expect(run([join('i', 'late', 'owl')], full)).toBe(full);
});

it('rejects blank, one-letter or duplicate names and taken or unknown masks', () => {
    const room = run([join('a', 'Sam')]);
    expect(run([join('b', ' sam ')], room)).toBe(room);
    expect(run([join('b', '   ')], room)).toBe(room);
    expect(run([join('b', ' J ')], room)).toBe(room);
    expect(names(run([join('b', 'Jo')], room))).toEqual(['Sam', 'Jo']);
    expect(run([join('b', 'Jo', MASKS[0].id)], room)).toBe(room);
    expect(run([{ ...join('b', 'Jo'), maskId: 'dragon' } as unknown as RoomEvent], room)).toBe(room);
});

it('only obeys the leader', () => {
    expect(run([lead({ type: 'startChoosing' }, 'b')], lobby)).toBe(lobby);
    expect(run([lead({ type: 'startChoosing' }, 'stranger')], lobby)).toBe(lobby);
    expect(run([lead({ type: 'pickGame', gameId: 'small' }, 'b')], select)).toBe(select);
    expect(run([lead({ type: 'startGame' }, 'b')], setup)).toBe(setup);
    expect(run([lead({ type: 'returnToSetup' }, 'b')], playing)).toBe(playing);
});

it('passes leadership at once when the leader leaves', () => {
    expect(lobby.leaderId).toBe('p1');
    expect(run([{ type: 'leave', deviceId: 'a' }], lobby).leaderId).toBe('p2');
});

it('passes leadership when a dropped leader stays away, and does not hand it back', () => {
    expect(run([{ type: 'passLeadership' }], lobby)).toBe(lobby);
    const passed = run([online('b'), { type: 'passLeadership' }], lobby);
    expect(passed.leaderId).toBe('p2');
    expect(run([online('a', 'b')], passed).leaderId).toBe('p2');
});

it('lets the leader hand over to a connected player, at any time', () => {
    const handOver = lead({ type: 'handOver', playerId: 'p2' });
    expect(run([handOver], lobby).leaderId).toBe('p2');
    expect(run([handOver], playing).leaderId).toBe('p2');
    expect(run([online('a'), handOver], lobby).leaderId).toBe('p1');
    expect(run([lead({ type: 'handOver', playerId: 'p2' }, 'b')], lobby)).toBe(lobby);
});

it('starts over in the lobby once everyone has left', () => {
    const empty = run(
        [
            { type: 'leave', deviceId: 'a' },
            { type: 'leave', deviceId: 'b' },
        ],
        setup,
    );
    expect(empty).toEqual(createInitialRoom('BCDF'));
});

it('moves the highlight one card at a time and stops at both ends', () => {
    const move = (step: 1 | -1) => lead({ type: 'moveHighlight', step });
    expect(select.highlightedGameId).toBe('unbuilt');
    expect(run([move(-1)], select)).toBe(select);
    expect(run([move(1), move(1), move(1), move(1)], select).highlightedGameId).toBe('big');
    expect(run([move(1), move(1), move(-1)], select).highlightedGameId).toBe('small');
});

it('only picks games that are built and fit the players', () => {
    const pick = (gameId: string, from: Room) => run([lead({ type: 'pickGame', gameId })], from).phase;
    expect(pick('unbuilt', select)).toBe('select');
    expect(pick('small', select)).toBe('setup');
    expect(pick('small', run([join('c')], select))).toBe('select');
    expect(pick('small', run([online('a')], select))).toBe('select');
});

it('lets latecomers join until the match starts, up to the picked game’s limit', () => {
    expect(names(run([join('c')], select))).toEqual(['aa', 'bb', 'cc']);
    expect(run([join('c')], setup)).toBe(setup);
    const bigSetup = run([lead({ type: 'pickGame', gameId: 'big' })], select);
    expect(names(run([join('c')], bigSetup))).toEqual(['aa', 'bb', 'cc']);
});

it('checks the player count again on start', () => {
    expect(run([{ type: 'removePlayer', playerId: 'p2' }, lead({ type: 'startGame' })], setup).phase).toBe('setup');
});

it('locks seats and settings during a match', () => {
    const attempts: RoomEvent[] = [
        join('c'),
        { type: 'leave', deviceId: 'b' },
        { type: 'removePlayer', playerId: 'p2' },
        lead({ type: 'changeSetting', key: 'target', value: 3 }),
        lead({ type: 'returnToSelect' }),
    ];
    expect(run(attempts, playing)).toBe(playing);
});

it('rejects invalid settings, and keeps valid ones when playing again', () => {
    const change = (value: number) => lead({ type: 'changeSetting', key: 'target', value });
    expect(run([change(99)], setup)).toBe(setup);
    const replayed = run([change(4), lead({ type: 'startGame' }), lead({ type: 'returnToSetup' })], setup);
    expect(replayed.settings.target).toBe(4);
});

it('plays the story during setup, under the leader’s control', () => {
    const open = lead({ type: 'openStory' });
    const move = (step: 1 | -1) => lead({ type: 'moveStory', step });
    const ended = (scene: number): RoomEvent => ({ type: 'storySceneEnded', scene });
    const scene = (...events: RoomEvent[]) => run(events, setup).storyScene;

    expect(run([lead({ type: 'openStory' }, 'b')], setup)).toBe(setup);
    expect(run([open], playing)).toBe(playing);
    expect(run([move(1), ended(0)], setup)).toBe(setup);
    expect(scene(open)).toBe(0);
    expect(scene(open, move(1), move(-1), move(-1))).toBe(0);
    expect(scene(open, move(1), ended(0))).toBe(1);
    expect(scene(open, ended(0), ended(1))).toBeNull();
    expect(scene(open, move(1), move(1))).toBeNull();
    expect(scene(open, lead({ type: 'closeStory' }))).toBeNull();
    expect(scene(open, lead({ type: 'startGame' }))).toBeNull();
});

it('ignores actions from devices without a seat', () => {
    expect(run([{ type: 'playerAction', deviceId: 'z', action: 'win' }], playing)).toBe(playing);
});

it('keeps the seat of a player who drops out, and restores it when they return', () => {
    const dropped = run([online('b')], playing);
    expect(dropped.players.map((player) => player.isConnected)).toEqual([false, true]);
    expect(run([online('a', 'b')], dropped).players).toEqual(playing.players);
});

it('lets a new device claim an empty seat, but never an occupied one', () => {
    const claim: RoomEvent = { type: 'claimSeat', deviceId: 'new-phone', playerId: 'p1' };
    expect(run([claim], playing)).toBe(playing);

    const claimed = run([online('b'), claim], playing);
    expect(claimed.players[0]).toMatchObject({ id: 'p1', name: 'aa', deviceId: 'new-phone', isConnected: true });
    const won = run([{ type: 'playerAction', deviceId: 'new-phone', action: 'win' }], claimed);
    expect(won.scores).toEqual({ p1: 1 });
});

it('keeps secrets out of what every phone can read', () => {
    const { publicRoom, privateStates } = createSnapshot(playing);
    expect(JSON.stringify(publicRoom)).not.toContain('spy');
    expect(privateStates).toEqual({ a: { isSpy: true }, b: { isSpy: false } });
});
