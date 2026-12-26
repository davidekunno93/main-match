import { useState } from 'react';
import PlayingCard from '@/components/PlayingCard';

type HiddenPairProps = {
    pair: number[];
    /** Ringed while peeking. */
    played: number | null;
};

/** The player's locked-in choice, covered so nobody can read it over their shoulder. */
const HiddenPair = ({ pair, played }: HiddenPairProps) => {
    const [isPeeking, setIsPeeking] = useState(false);
    const cover = () => setIsPeeking(false);

    return (
        <button
            type="button"
            onPointerDown={() => setIsPeeking(true)}
            onPointerUp={cover}
            onPointerLeave={cover}
            onPointerCancel={cover}
            onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && setIsPeeking(true)}
            onKeyUp={cover}
            onBlur={cover}
            onContextMenu={(e) => e.preventDefault()}
            className="flex touch-none flex-col items-center gap-6 select-none"
        >
            <span className="flex gap-4">
                {pair.map((card) => (
                    <PlayingCard
                        key={card}
                        // Not even in the page until the player asks for it.
                        value={isPeeking ? card : null}
                        isFaceDown={!isPeeking}
                        isChosen={isPeeking && card === played}
                        className="text-[7.5rem]"
                    />
                ))}
            </span>
            <span className="text-xl font-semibold underline underline-offset-4">Hold to peek</span>
            <span role="status" className="sr-only">
                {isPeeking && (played === null ? `You showed ${pair.join(' and ')}` : `You played ${played}`)}
            </span>
        </button>
    );
};

export default HiddenPair;
