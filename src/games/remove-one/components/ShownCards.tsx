import PlayingCard from '@/components/PlayingCard';
import { cn } from '@/utils/cn';
import type { PublicSeat, Stage } from '../logic';

type ShownCardsProps = {
    stage: Stage;
    seat: PublicSeat;
    isResultShown: boolean;
    isWinner: boolean;
    /** The played card matches someone else's. */
    isCancelled: boolean;
    turnDelayMs: number;
    /** Set the card width with a font size. */
    className?: string;
};

/** A player's two cards on the table, face down until everyone has shown theirs. In the reveal, the one they removed turns face down. */
const ShownCards = ({ stage, seat, isResultShown, isWinner, isCancelled, turnDelayMs, className }: ShownCardsProps) => {
    const isEmpty = seat.isSittingOut || (stage === 'showing' && !seat.isReady);

    return (
        <div className={cn('flex justify-center gap-[0.09em]', className)}>
            {[0, 1].map((i) => {
                if (isEmpty) {
                    return (
                        <span
                            key={`empty-${i}`}
                            className="block h-[1.413em] w-[1em] rounded-[0.065em] border-4 border-dashed border-felt-lit"
                        />
                    );
                }
                const card = seat.pair?.[i] ?? null;
                const isPlayed = card !== null && card === seat.played;
                return (
                    <span
                        key={i}
                        className={cn(
                            'remove-one-deal block transition-transform duration-200 motion-reduce:transition-none',
                            isResultShown && isPlayed && isWinner && '-translate-y-[0.12em]',
                        )}
                    >
                        <PlayingCard
                            value={card}
                            isFaceDown={card === null || (stage === 'reveal' && !isPlayed)}
                            isChosen={isResultShown && isPlayed && isWinner}
                            isStruckOut={isResultShown && isPlayed && isCancelled}
                            turnDelayMs={turnDelayMs}
                        />
                    </span>
                );
            })}
        </div>
    );
};

export default ShownCards;
