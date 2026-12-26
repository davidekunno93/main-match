import { useState } from 'react';
import VictoryToken from '@/components/VictoryToken';
import type { Player } from '@/room/types';
import { cn } from '@/utils/cn';
import { formatChange } from '@/utils/points';
import { useStepsSince } from '@/utils/useStepsSince';
import { getCountryName } from '../flagData';
import { getRevealBeats, getTokensWon, type RoundResult } from '../logic';
import Flag from './Flag';

type PhoneRevealProps = {
    result: RoundResult;
    me: Player;
    isTiebreaker: boolean;
};

/** The player's own picks, marked. Each part waits for the TV to get there. */
const PhoneReveal = ({ result, me, isTiebreaker }: PhoneRevealProps) => {
    const [startedAt] = useState(() => Date.now());
    const { trapAt, tokenAt } = getRevealBeats(result);
    const arePicksShown = useStepsSince(startedAt + trapAt) > 0;
    const isWinnerShown = useStepsSince(startedAt + tokenAt) > 0;
    const picks = result.picks[me.id] ?? [];
    const isWinner = result.winnerIds.includes(me.id);

    if (!arePicksShown) {
        return (
            <div className="my-auto flex flex-col items-center gap-6 pb-4 text-center">
                <h1 className="font-display text-5xl leading-none font-bold text-balance">How did you do?</h1>
                <p className="text-xl leading-snug text-host">Watch the main screen.</p>
            </div>
        );
    }

    const score = result.roundScores[me.id] ?? 0;
    const getVerdict = () => {
        if (isWinnerShown && isTiebreaker) return isWinner ? 'You win the tiebreaker' : 'Not this time';
        if (isWinnerShown && isWinner) return result.isCleanSweep ? 'Clean sweep!' : 'You win the round';
        return score === 0 ? 'No points this round' : `${formatChange(score)} this round`;
    };
    const hasWonToken = isWinnerShown && isWinner && !isTiebreaker;

    return (
        <div aria-live="polite" className="my-auto flex flex-col items-center gap-4 pb-2">
            <div className="flex items-center gap-4">
                {hasWonToken && (
                    <div className="flex shrink-0 gap-1">
                        {Array.from({ length: getTokensWon(result) }, (_, i) => (
                            <VictoryToken
                                key={i}
                                maskId={me.maskId}
                                className={result.isCleanSweep ? 'w-16' : 'w-20'}
                            />
                        ))}
                    </div>
                )}
                <div className="flex flex-col gap-1.5">
                    <h1 className="font-display text-[2.25rem] leading-none font-bold text-balance">{getVerdict()}</h1>
                    {hasWonToken && (
                        <p className="text-lg leading-none font-semibold">
                            {formatChange(score)}, and {result.isCleanSweep ? 'two victory tokens' : 'a victory token'}
                        </p>
                    )}
                </div>
            </div>
            {picks.length === 0 && <p className="text-xl">You didn't pick any flags.</p>}
            <ul className="flex w-full flex-col gap-1.5">
                {picks.map((code) => {
                    const isRight = result.targets.includes(code);
                    return (
                        <li key={code} className="flex h-12 items-center gap-3 bg-shade pr-3">
                            <span className="grid h-full w-16 shrink-0 place-items-center">
                                <Flag code={code} className="h-full outline-0" />
                            </span>
                            <span className="flex-1 text-lg leading-none font-semibold">{getCountryName(code)}</span>
                            <span className={cn('text-lg font-bold', isRight ? 'text-brass' : 'text-ember-lit')}>
                                {isRight ? 'Right' : 'Wrong'}
                            </span>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

export default PhoneReveal;
