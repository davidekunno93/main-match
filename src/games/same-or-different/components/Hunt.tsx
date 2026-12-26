import { useState } from 'react';
import Button from '@/components/Button';
import type { Player } from '@/room/types';
import { cn } from '@/utils/cn';
import { formatChange } from '@/utils/points';
import { useSecondsLeft } from '@/utils/useSecondsLeft';
import { CONFIG, type Feedback } from '../logic';
import { describeTile, explainMistake, formatTriplet, type Tile } from '../tiles';
import ShapeTile from './ShapeTile';

type HuntProps = {
    board: Tile[];
    showLetters: boolean;
    isCompleteBlocked: boolean;
    isLockedOut: boolean;
    feedback: Feedback | null;
    players: Player[];
    onSubmit: (positions: number[]) => void;
    onComplete: () => void;
};

/** The host decides when it ends. This counts from when the phone heard, since the two clocks can differ. */
const LockoutLabel = () => {
    const [endsAt] = useState(() => Date.now() + CONFIG.WRONG_ANSWER_LOCKOUT_MS);
    return <>Locked for {Math.max(1, useSecondsLeft(endsAt))}</>;
};

const Hunt = ({
    board,
    showLetters,
    isCompleteBlocked,
    isLockedOut,
    feedback,
    players,
    onSubmit,
    onComplete,
}: HuntProps) => {
    const [picked, setPicked] = useState<number[]>([]);

    const handlePick = (position: number) => {
        if (picked.includes(position)) setPicked(picked.filter((other) => other !== position));
        else if (picked.length < 3) setPicked([...picked, position]);
    };
    const handleSubmit = () => {
        onSubmit(picked);
        setPicked([]);
    };
    const handleComplete = () => {
        onComplete();
        setPicked([]);
    };

    const getFeedback = () => {
        switch (feedback?.type) {
            case 'found':
                return `${formatTriplet(feedback.positions)} is a triplet. ${formatChange(CONFIG.CORRECT_TRIPLET_POINTS)}`;
            case 'taken':
                return `Already found by ${players.find((player) => player.id === feedback.finderId)?.name}`;
            case 'wrong': {
                const [reason] = explainMistake(feedback.positions.map((position) => board[position - 1]!));
                return `${formatChange(CONFIG.WRONG_TRIPLET_POINTS)}. ${reason}`;
            }
            case 'wrongComplete':
                return `${formatChange(CONFIG.WRONG_COMPLETE_POINTS)}. There's more to find!`;
        }
    };
    const isMistake = feedback?.type === 'wrong' || feedback?.type === 'wrongComplete';

    return (
        <>
            <p
                key={feedback?.id}
                role="status"
                className={cn(
                    'min-h-7 text-center text-lg leading-7 font-bold whitespace-nowrap',
                    isMistake && 'same-or-different-shake text-ember-lit',
                    feedback?.type === 'found' && 'text-brass',
                )}
            >
                {getFeedback() ?? 'Tap three tiles'}
            </p>
            {/* Shrinks on short phones, so the board and both buttons fit without scrolling. */}
            <div className="mx-auto grid w-full max-w-[max(12rem,calc(100dvh-26.5rem))] grid-cols-3 gap-3 p-1">
                {board.map((tile, i) => {
                    const position = i + 1;
                    const isPicked = picked.includes(position);
                    return (
                        <button
                            key={position}
                            type="button"
                            aria-label={`${position}, ${describeTile(tile)}`}
                            aria-pressed={isPicked}
                            disabled={isLockedOut}
                            onClick={() => handlePick(position)}
                            className="touch-manipulation disabled:opacity-40"
                        >
                            <ShapeTile
                                tile={tile}
                                position={position}
                                hasLetter={showLetters}
                                ring={isPicked ? 'brass' : null}
                                className="w-full"
                            />
                        </button>
                    );
                })}
            </div>
            <Button className="mt-auto" disabled={isLockedOut || picked.length < 3} onClick={handleSubmit}>
                {isLockedOut ? <LockoutLabel /> : `Submit (${picked.length}/3)`}
            </Button>
            <Button
                variant="secondary"
                className="mt-2.5"
                disabled={isLockedOut || isCompleteBlocked}
                onClick={handleComplete}
            >
                {isCompleteBlocked ? "There's more to find!" : 'Complete: none left'}
            </Button>
        </>
    );
};

export default Hunt;
