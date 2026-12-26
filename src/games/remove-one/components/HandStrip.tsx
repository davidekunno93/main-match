import { cn } from '@/utils/cn';
import { CARDS } from '../logic';
import LockIcon from './LockIcon';

/** Which numbers a player has left. Every number keeps its place, so hands are easy to compare. */
type HandStripProps = { hand: number[]; locked: number | null };

const HandStrip = ({ hand, locked }: HandStripProps) => {
    const label = `Cards left: ${hand.join(', ')}.${locked === null ? '' : ` ${locked} is locked.`}`;

    return (
        <div role="img" aria-label={label} className="grid w-full grid-cols-4 gap-1">
            {CARDS.map((card) => {
                const isLeft = hand.includes(card);
                const isLocked = locked === card;
                return (
                    <span
                        key={card}
                        className={cn(
                            'relative grid h-10 place-items-center rounded-sm bg-card font-display text-[2rem] leading-none font-bold text-ink',
                            isLocked && 'bg-card-worn',
                            !isLeft && 'bg-felt-hollow',
                        )}
                    >
                        {isLeft && <span className="-translate-y-0.5">{card}</span>}
                        {isLocked && <LockIcon className="absolute top-0.5 right-0.5 size-3.5" />}
                    </span>
                );
            })}
        </div>
    );
};

export default HandStrip;
