import type { ControllerViewProps } from '../types';
import type { TapRaceAction, TapRaceSettings, TapRaceState } from './logic';

const TapRaceController = ({ dispatch }: ControllerViewProps<TapRaceSettings, TapRaceState, null, TapRaceAction>) => (
    <button
        type="button"
        onClick={() => dispatch({ type: 'tap' })}
        className="mb-3 flex-1 touch-manipulation bg-felt-lit font-display text-9xl font-bold text-white shadow-[0_12px_0_var(--color-felt-lip)] select-none active:translate-y-3 active:bg-felt-press active:shadow-none"
    >
        Tap!
    </button>
);

export default TapRaceController;
