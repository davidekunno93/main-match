import { useState } from 'react';
import Button from '@/components/Button';
import PlayingCard from '@/components/PlayingCard';
import LockIcon from './LockIcon';

const BUTTON_TEXT = ['Pick 2 numbers', 'Pick 1 more', 'Lock them in'];

type ShowTwoProps = {
    hand: number[];
    /** Can't be shown this round. */
    locked: number | null;
    onShow: (cards: number[]) => void;
};

const ShowTwo = ({ hand, locked, onShow }: ShowTwoProps) => {
    const [picked, setPicked] = useState<number[]>([]);

    const handlePick = (card: number) =>
        // A third pick replaces the oldest, so changing your mind takes one tap.
        setPicked(picked.includes(card) ? picked.filter((other) => other !== card) : [...picked, card].slice(-2));

    return (
        <>
            <h1 className="font-display text-5xl leading-none font-bold">Show two</h1>
            <div className="grid grid-cols-4 justify-items-center gap-y-4">
                {hand.map((card) => {
                    const isLocked = card === locked;
                    return (
                        <button
                            key={card}
                            type="button"
                            aria-label={isLocked ? `${card}, locked this round` : String(card)}
                            aria-pressed={picked.includes(card)}
                            disabled={isLocked}
                            onClick={() => handlePick(card)}
                            className="relative touch-manipulation"
                        >
                            <PlayingCard
                                value={card}
                                isChosen={picked.includes(card)}
                                isWorn={isLocked}
                                className="text-[4.5rem]"
                            />
                            {isLocked && (
                                <span className="absolute -top-2 -right-2 grid size-8 place-items-center bg-ink text-bone">
                                    <LockIcon className="size-5" />
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
            <p className="text-xl leading-snug text-host">
                {locked === null
                    ? 'Everyone will see these two. Then you remove one and play the other.'
                    : `The ${locked} is locked this round, because you removed it last time.`}
            </p>
            <Button className="mt-auto" disabled={picked.length < 2} onClick={() => onShow(picked)}>
                {BUTTON_TEXT[picked.length]}
            </Button>
        </>
    );
};

export default ShowTwo;
