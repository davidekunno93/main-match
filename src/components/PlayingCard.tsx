import { cn } from '@/utils/cn';
import Keyhole from './Keyhole';

const FACE_CLASS = 'absolute inset-0 rounded-[0.065em] p-[0.054em] backface-hidden';
const FRAME_CLASS = 'flex h-full items-center justify-center rounded-[0.022em] border-2';

type PlayingCardProps = {
    /** null for a card nobody may know yet. It must then be face down. */
    value: number | null;
    isFaceDown?: boolean;
    /** Brass ring: the player's own pick, or the winning card. */
    isChosen?: boolean;
    /** Can't be picked. */
    isWorn?: boolean;
    isStruckOut?: boolean;
    /** Delays the turn, to reveal cards one after another. */
    turnDelayMs?: number;
    /** Set the width with a font size, e.g. text-[8rem]. */
    className?: string;
};

/** Turns over when isFaceDown changes. Say the number in text nearby, since the card itself is hidden from screen readers. */
const PlayingCard = ({
    value,
    isFaceDown = false,
    isChosen = false,
    isWorn = false,
    isStruckOut = false,
    turnDelayMs = 0,
    className,
}: PlayingCardProps) => (
    <span aria-hidden className={cn('block perspective-[5em]', className)}>
        <span
            className={cn(
                'relative block h-[1.413em] w-[1em] transition-transform duration-[420ms] ease-[cubic-bezier(.3,1.4,.5,1)] transform-3d motion-reduce:transition-none',
                isFaceDown && 'rotate-y-180',
            )}
            style={{ transitionDelay: `${turnDelayMs}ms` }}
        >
            <span
                className={cn(
                    FACE_CLASS,
                    'bg-bone text-ink shadow-[0_0.033em_0_var(--color-shade)]',
                    (isWorn || isStruckOut) && 'bg-card-worn',
                    isChosen && 'shadow-[0_0_0_0.055em_var(--color-brass)]',
                )}
            >
                <span className={cn(FRAME_CLASS, 'border-ink')}>
                    <span className="-translate-y-[0.09em] font-display text-[0.92em] leading-none font-bold">
                        {value}
                    </span>
                </span>
                {isStruckOut && (
                    <svg viewBox="0 0 184 260" className="absolute inset-0 size-full overflow-visible">
                        <path
                            fill="var(--color-ember)"
                            d="M-10 230 46 159 92 118 100 120 198 24 140 99 98 139 88 136Z"
                        />
                    </svg>
                )}
            </span>
            <span className={cn(FACE_CLASS, 'rotate-y-180 bg-ink shadow-[0_0.033em_0_var(--color-shade)]')}>
                <span className={cn(FRAME_CLASS, 'border-brass text-brass')}>
                    <Keyhole className="h-[0.72em]" />
                </span>
            </span>
        </span>
    </span>
);

export default PlayingCard;
