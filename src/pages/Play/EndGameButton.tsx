import { useState } from 'react';
import Button from '@/components/Button';

/** Asks once before throwing the match away. Kept small, away from the game's own controls. */
const EndGameButton = ({ onEnd }: { onEnd: () => void }) => {
    const [isConfirming, setIsConfirming] = useState(false);

    if (!isConfirming) {
        return (
            <button
                type="button"
                onClick={() => setIsConfirming(true)}
                className="min-h-11 self-end text-lg font-semibold underline underline-offset-4"
            >
                End game
            </button>
        );
    }
    return (
        <div className="flex flex-col gap-3">
            <p className="text-xl font-semibold">End this game for everyone? Nobody wins.</p>
            <div className="grid grid-cols-2 items-start gap-3.5">
                <Button variant="danger" onClick={onEnd}>
                    End it
                </Button>
                <Button variant="secondary" className="min-h-16" onClick={() => setIsConfirming(false)}>
                    Keep playing
                </Button>
            </div>
        </div>
    );
};

export default EndGameButton;
