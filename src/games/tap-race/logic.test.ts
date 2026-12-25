import { expect, it } from 'vitest';
import { createInitialState, reduce } from './logic';

const context = {
    players: [{ id: 'a', name: 'Ada', maskId: 'owl' as const, deviceId: 'd', isConnected: true }],
    settings: { durationSeconds: 10, hideScores: false },
    now: 0,
};

it('counts taps until time runs out', () => {
    let state = createInitialState(context);
    state = reduce(state, { type: 'tap' }, { ...context, senderId: 'a', now: 9_999 });
    state = reduce(state, { type: 'tap' }, { ...context, senderId: 'a', now: 10_000 });
    expect(state.taps.a).toBe(1);
});

it('only lets the host end the round', () => {
    const state = createInitialState(context);
    expect(reduce(state, { type: 'timeUp' }, { ...context, senderId: 'a' }).isOver).toBe(false);
    expect(reduce(state, { type: 'timeUp' }, { ...context, senderId: null }).isOver).toBe(true);
});
