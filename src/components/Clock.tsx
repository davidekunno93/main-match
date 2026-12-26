import { cn } from '@/utils/cn';

const URGENT_SECONDS = 10;

type ClockProps = {
    secondsLeft: number;
    totalSeconds: number;
};

/** The host screen's countdown. Turns to ember for the last ten seconds. */
const Clock = ({ secondsLeft, totalSeconds }: ClockProps) => {
    const isUrgent = secondsLeft <= URGENT_SECONDS;

    return (
        <div
            role="timer"
            aria-label={`${secondsLeft} seconds left`}
            className={cn('flex items-center gap-10 px-10 py-6', isUrgent ? 'bg-ember text-white' : 'surface-night')}
        >
            <span
                className={cn(
                    '-translate-y-[0.12em] font-display text-[10.5rem] leading-[0.9] font-bold',
                    totalSeconds >= 100 ? 'w-60' : 'w-48',
                )}
            >
                {secondsLeft}
            </span>
            <span aria-hidden className={cn('h-8 flex-1', isUrgent ? 'bg-ember-lip' : 'bg-shade')}>
                <span
                    className="block h-full origin-left bg-current transition-transform duration-200 ease-linear"
                    style={{ transform: `scaleX(${secondsLeft / totalSeconds})` }}
                />
            </span>
        </div>
    );
};

export default Clock;
