import type { SettingField, SettingValue } from '@/games/settings';
import { cn } from '@/utils/cn';

const STEP_BUTTON_CLASS =
    'size-14 shrink-0 border-2 border-bone text-4xl leading-none font-semibold disabled:border-slab disabled:text-slab-text';

type SettingControlProps = {
    field: SettingField;
    labelId: string;
    value: SettingValue;
    onChange: (value: SettingValue) => void;
};

const SettingControl = ({ field, labelId, value, onChange }: SettingControlProps) => {
    switch (field.type) {
        case 'number': {
            const current = Number(value);
            return (
                <div role="group" aria-labelledby={labelId} className="flex items-center justify-between">
                    <button
                        type="button"
                        aria-label="Less"
                        disabled={current - field.step < field.min}
                        onClick={() => onChange(current - field.step)}
                        className={STEP_BUTTON_CLASS}
                    >
                        −
                    </button>
                    <output className="flex items-baseline gap-2 text-xl font-semibold">
                        <span className="font-display text-6xl leading-none font-bold text-brass">{current}</span>
                        {field.unit}
                    </output>
                    <button
                        type="button"
                        aria-label="More"
                        disabled={current + field.step > field.max}
                        onClick={() => onChange(current + field.step)}
                        className={STEP_BUTTON_CLASS}
                    >
                        +
                    </button>
                </div>
            );
        }
        case 'toggle':
            return (
                <button
                    type="button"
                    role="switch"
                    aria-checked={value === true}
                    aria-labelledby={labelId}
                    onClick={() => onChange(value !== true)}
                    className="grid h-14 w-full grid-cols-2 bg-slab text-xl font-bold"
                >
                    {[false, true].map((option) => (
                        <span
                            key={String(option)}
                            aria-hidden
                            className={cn(
                                'grid h-full place-items-center text-slab-text',
                                option === value && 'bg-felt text-bone shadow-[0_0_0_4px_var(--color-brass)]',
                            )}
                        >
                            {option ? 'On' : 'Off'}
                        </span>
                    ))}
                </button>
            );
        case 'select':
            return (
                <select
                    aria-labelledby={labelId}
                    value={String(value)}
                    onChange={(e) => onChange(e.target.value)}
                    className="h-15 w-full bg-bone px-4 text-2xl font-semibold text-ink"
                >
                    {field.options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            );
    }
};

export default SettingControl;
