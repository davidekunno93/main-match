import type { SettingsSchema, SettingsValues } from '../settings';
import type { GameActionContext, GameContext } from '../types';

export const settings = {
    durationSeconds: { type: 'number', label: 'Round length', default: 10, min: 5, max: 30, step: 5, unit: 'sec' },
    hideScores: { type: 'toggle', label: 'Hide scores until the end', default: false },
} satisfies SettingsSchema;

export type TapRaceSettings = SettingsValues<typeof settings>;
export type TapRaceState = { endsAt: number; isOver: boolean; taps: Record<string, number> };
export type TapRaceAction = { type: 'tap' } | { type: 'timeUp' };

export const createInitialState = ({ players, settings, now }: GameContext<TapRaceSettings>): TapRaceState => ({
    endsAt: now + settings.durationSeconds * 1000,
    isOver: false,
    taps: Object.fromEntries(players.map((player) => [player.id, 0])),
});

export const reduce = (
    state: TapRaceState,
    action: TapRaceAction,
    { senderId, now }: GameActionContext<TapRaceSettings>,
): TapRaceState => {
    if (action.type === 'timeUp' && senderId === null) return { ...state, isOver: true };
    if (action.type === 'tap' && senderId !== null && now < state.endsAt) {
        return { ...state, taps: { ...state.taps, [senderId]: (state.taps[senderId] ?? 0) + 1 } };
    }
    return state;
};
