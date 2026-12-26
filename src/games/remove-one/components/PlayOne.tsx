import { useState } from 'react';
import Button from '@/components/Button';
import PlayingCard from '@/components/PlayingCard';

type PlayOneProps = {
    pair: number[];
    onPlay: (card: number) => void;
};

const PlayOne = ({ pair, onPlay }: PlayOneProps) => {
    const [picked, setPicked] = useState<number>();
    const removed = pair.find((card) => card !== picked);

    return (
        <>
            <h1 className="font-display text-5xl leading-none font-bold">Play one</h1>
            <div className="flex justify-center gap-6 py-4">
                {pair.map((card) => (
                    <button
                        key={card}
                        type="button"
                        aria-label={`Play the ${card}`}
                        aria-pressed={card === picked}
                        onClick={() => setPicked(card)}
                        className="touch-manipulation"
                    >
                        <PlayingCard
                            value={card}
                            isChosen={card === picked}
                            isWorn={picked !== undefined && card !== picked}
                            className="text-[8.75rem]"
                        />
                    </button>
                ))}
            </div>
            <p className="text-xl leading-snug text-host">
                {picked === undefined
                    ? 'The lowest number nobody else plays wins the round.'
                    : `The ${picked} is used up. The ${removed} goes back to your hand, locked for a round.`}
            </p>
            <Button
                className="mt-auto"
                disabled={picked === undefined}
                onClick={() => picked !== undefined && onPlay(picked)}
            >
                {picked === undefined ? 'Pick the one to play' : `Play the ${picked}`}
            </Button>
        </>
    );
};

export default PlayOne;
