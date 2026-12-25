import Triangle from '@/components/Triangle';
import { cn } from '@/utils/cn';

type MoreGamesProps = {
    side: 'left' | 'right';
    /** How many cards are out of view on this side. Nothing shows at 0. */
    count: number;
};

const MoreGames = ({ side, count }: MoreGamesProps) => {
    if (count <= 0) return null;

    return (
        <div
            className={cn(
                'absolute top-2 bottom-0 flex w-24 flex-col items-center justify-center gap-4.5 bg-ink text-center text-[2rem] leading-none font-bold text-bone',
                side === 'left' ? 'left-0' : 'right-0',
            )}
        >
            <Triangle direction={side} className="h-18 w-12" />
            <span>
                {count}
                <br />
                more
            </span>
        </div>
    );
};

export default MoreGames;
