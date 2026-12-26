import VictoryToken from '@/components/VictoryToken';
import type { Player } from '@/room/types';
import { formatPointsLabel } from '@/utils/points';
import { CONFIG, getTokensWon, type RoundResult } from '../logic';

export type RevealBeat = 'reason' | 'missed' | 'token';

type RoundVerdictProps = {
    beat: RevealBeat;
    result: RoundResult;
    players: Player[];
};

/** Tells how the round ended, one thing at a time: why it stopped, what was missed, who gets the token. */
const RoundVerdict = ({ beat, result, players }: RoundVerdictProps) => {
    const { completeCallerId, tokenWinnerId, isCleanSweep, missedTriplets } = result;
    const caller = players.find((player) => player.id === completeCallerId);
    const winner = players.find((player) => player.id === tokenWinnerId);

    const getMessage = () => {
        if (beat === 'reason') {
            return caller
                ? {
                      title: `${caller.name} called Complete`,
                      body: `Right! ${formatPointsLabel(CONFIG.CORRECT_COMPLETE_POINTS)}.`,
                  }
                : { title: "Time's up!", body: '' };
        }
        if (beat === 'missed') {
            const count = missedTriplets.length;
            if (caller) return { title: 'Every triplet was found', body: '' };
            if (count === 0) return { title: 'It was complete', body: 'And nobody called it!' };
            return {
                title: `${count} still out there`,
                body: count === 1 ? 'Nobody found this one.' : 'Nobody found these.',
            };
        }
        if (!winner) return { title: 'No token this round', body: 'Nobody found a triplet.' };
        return isCleanSweep
            ? { title: 'Clean sweep!', body: `${winner.name} found the most triplets and called Complete.` }
            : { title: `${winner.name} wins the round`, body: 'Found the most triplets.' };
    };
    const { title, body } = getMessage();

    return (
        <div aria-live="polite" className="flex flex-1 items-center gap-10">
            {beat === 'token' &&
                winner &&
                Array.from({ length: getTokensWon(result) }, (_, i) => (
                    <VictoryToken
                        key={i}
                        maskId={winner.maskId}
                        className={isCleanSweep ? 'same-or-different-sweep w-44 shrink-0' : 'w-52 shrink-0'}
                    />
                ))}
            <div className="flex flex-col gap-4">
                <p className="font-display text-[5rem] leading-[0.95] font-bold text-balance text-host">{title}</p>
                {body && <p className="text-[2.5rem] leading-[1.15] font-bold">{body}</p>}
            </div>
        </div>
    );
};

export default RoundVerdict;
