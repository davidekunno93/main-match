import { useState } from 'react';
import VictoryToken from '@/components/VictoryToken';
import type { Player } from '@/room/types';
import { formatPointsLabel } from '@/utils/points';
import { useStepsSince } from '@/utils/useStepsSince';
import { getRevealBeats, getTokensWon, type RoundResult } from '../logic';

type PhoneVerdictProps = {
    result: RoundResult;
    roundPoints: number;
    me: Player;
};

/** Waits for the TV to give out the token. */
const PhoneVerdict = ({ result, roundPoints, me }: PhoneVerdictProps) => {
    const [shownAt] = useState(() => Date.now() + getRevealBeats(result.missedTriplets.length).tokenAt);
    const isShown = useStepsSince(shownAt) > 0;
    const isWinner = result.tokenWinnerId === me.id;
    const tokens = getTokensWon(result);

    const getVerdict = () => {
        if (!isShown) return result.completeCallerId === me.id ? 'You called it!' : 'Round over';
        if (!isWinner) return 'Not this round';
        return result.isCleanSweep ? 'Clean sweep!' : 'You win the round';
    };

    return (
        <div aria-live="polite" className="my-auto flex flex-col items-center gap-5 pb-4 text-center">
            {isShown && isWinner && (
                <div className="flex gap-3">
                    {Array.from({ length: tokens }, (_, i) => (
                        <VictoryToken key={i} maskId={me.maskId} className="w-36" />
                    ))}
                </div>
            )}
            <h1 className="font-display text-5xl leading-none font-bold text-balance">{getVerdict()}</h1>
            <p className="text-[1.375rem] leading-snug">
                {isShown && isWinner && `${tokens} victory ${tokens === 1 ? 'token' : 'tokens'}, and `}
                {formatPointsLabel(roundPoints)} this round
            </p>
            {!isShown && <p className="text-xl leading-snug text-host">Watch the main screen.</p>}
        </div>
    );
};

export default PhoneVerdict;
