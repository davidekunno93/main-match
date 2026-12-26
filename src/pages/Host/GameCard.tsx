import type { CatalogEntry } from '@/games/types';
import { cn } from '@/utils/cn';
import { isLongName } from '@/utils/isLongName';

type GameCardProps = {
    entry: CatalogEntry;
    isHighlighted: boolean;
    /** Replaces the category when the game can't be picked. */
    unavailableReason: string | null;
};

const GameCard = ({ entry, isHighlighted, unavailableReason }: GameCardProps) => (
    <article
        aria-current={isHighlighted}
        className={cn(
            'h-105 w-75 rounded-2xl bg-card p-3 text-ink shadow-[0_0.5rem_0_var(--color-felt-deep)] transition-transform duration-200 ease-[cubic-bezier(.3,1.4,.5,1)] motion-reduce:transition-none',
            unavailableReason && 'bg-card-worn',
            isHighlighted &&
                '-translate-y-8.5 shadow-[0_0_0_0.75rem_var(--color-brass),0_2.875rem_0_var(--color-felt-deep)]',
            isHighlighted && !unavailableReason && 'bg-bone',
        )}
    >
        <div className="flex h-full flex-col items-center justify-between rounded-md border-2 border-ink px-2 pt-5 pb-3.5 text-center">
            <img
                src={entry.cardArt}
                alt=""
                className={cn(isLongName(entry.name) ? 'size-51' : 'size-59', unavailableReason && 'opacity-55')}
            />
            <h3
                className={cn(
                    'font-display font-bold',
                    isLongName(entry.name)
                        ? 'text-[2.625rem] leading-[0.92] text-balance'
                        : 'text-[2.9375rem] leading-none whitespace-nowrap',
                )}
            >
                {entry.name}
            </h3>
            <p
                className={cn(
                    'text-[1.75rem] leading-none font-semibold',
                    unavailableReason && 'bg-ink px-3 pt-1.5 pb-2 text-bone',
                )}
            >
                {unavailableReason ?? entry.category}
            </p>
        </div>
    </article>
);

export default GameCard;
