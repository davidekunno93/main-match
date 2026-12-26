import { useState } from 'react';
import Button from '@/components/Button';
import { cn } from '@/utils/cn';
import { CONFIG } from '../logic';
import Flag from './Flag';

type PickFlagsProps = {
    grid: string[];
    /** What the host has, e.g. after the page was refreshed. */
    initialPicks: string[];
    onChange: (flags: string[]) => void;
    onLockIn: (flags: string[]) => void;
};

const PickFlags = ({ grid, initialPicks, onChange, onLockIn }: PickFlagsProps) => {
    const [picked, setPicked] = useState(initialPicks);
    const [extraTaps, setExtraTaps] = useState(0);
    const isFull = picked.length === CONFIG.TARGET_COUNT;

    const handlePick = (code: string) => {
        if (isFull && !picked.includes(code)) {
            setExtraTaps(extraTaps + 1);
            return;
        }
        const next = picked.includes(code) ? picked.filter((other) => other !== code) : [...picked, code];
        setPicked(next);
        onChange(next);
    };

    return (
        <>
            {/* Shrinks on short phones, so the flags and the button fit without scrolling. */}
            <div className="-mx-3 my-auto flex justify-center">
                <div className="grid w-full max-w-[max(15rem,calc(100dvh-20rem))] grid-cols-5 gap-1">
                    {grid.map((code, i) => {
                        const isPicked = picked.includes(code);
                        return (
                            <button
                                key={code}
                                type="button"
                                // Naming the country would give it away.
                                aria-label={`Row ${Math.floor(i / 5) + 1}, flag ${(i % 5) + 1}`}
                                aria-pressed={isPicked}
                                onClick={() => handlePick(code)}
                                className={cn(
                                    'flex touch-manipulation flex-col items-center gap-0.5 border-3 border-transparent bg-shade/60 px-0.5 pt-0.5 pb-px',
                                    isPicked && 'border-brass',
                                )}
                            >
                                <Flag code={code} className="w-full outline-2" />
                                <span aria-hidden className="grid h-3.5 place-items-center">
                                    {isPicked && (
                                        <svg viewBox="0 0 16 12" className="h-3">
                                            <path
                                                d="M1.5 6 6 10.5 14.5 1.5"
                                                fill="none"
                                                stroke="var(--color-brass)"
                                                strokeWidth="3"
                                            />
                                        </svg>
                                    )}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>
            <Button disabled={!isFull} onClick={() => onLockIn(picked)}>
                <span key={extraTaps} className={extraTaps > 0 ? 'flag-counter-full' : undefined}>
                    Lock in ({picked.length}/{CONFIG.TARGET_COUNT})
                </span>
            </Button>
        </>
    );
};

export default PickFlags;
