import VictoryToken from '@/components/VictoryToken';
import type { Player } from '@/room/types';
import { cn } from '@/utils/cn';
import { joinNames } from '@/utils/joinNames';
import { getCountryName } from '../flagData';
import { CONFIG, getTokensWon, type getTrap, type RoundResult } from '../logic';
import Flag from './Flag';

export type RevealBeat = 'flags' | 'trap' | 'token';

type RevealMessageProps = {
    beat: RevealBeat;
    result: RoundResult;
    trap: ReturnType<typeof getTrap>;
    players: Player[];
    isTiebreaker: boolean;
};

const NamedFlag = ({ code, label }: { code: string; label: string }) => (
    <figure className="flex w-34 flex-col gap-2">
        <span className="grid place-items-center">
            <Flag code={code} className="w-full" />
        </span>
        <figcaption className="text-center text-[1.75rem] leading-none font-semibold">{label}</figcaption>
    </figure>
);

/** Tells the result one thing at a time: the flags, the biggest trap, then who wins the round. */
const RevealMessage = ({ beat, result, trap, players, isTiebreaker }: RevealMessageProps) => {
    const winners = players.filter((player) => result.winnerIds.includes(player.id));
    const [winner] = winners;
    const names = joinNames(winners);

    const renderTitle = (title: string, body?: string) => (
        <div className="flex flex-col gap-3">
            <p
                className={cn(
                    'font-display font-bold text-balance text-host',
                    // Long country names, and two names at once, need the room.
                    title.length > 26 ? 'text-[2.75rem]' : 'text-[3.75rem]',
                    // After the size, which would otherwise reset it.
                    'leading-[0.95]',
                )}
            >
                {title}
            </p>
            {body && <p className="text-[2rem] leading-[1.1] font-bold">{body}</p>}
        </div>
    );

    const renderBeat = () => {
        if (beat === 'flags') return renderTitle('These five were in the ten');
        if (beat === 'trap' && trap) {
            const fallen = players.filter((player) => trap.playerIds.includes(player.id));
            const who = fallen.length === 1 ? fallen[0]?.name : `${fallen.length} of you`;
            const title = `${who} fell for ${getCountryName(trap.flag)}!`;
            return (
                <>
                    <NamedFlag code={trap.flag} label="Wrong" />
                    {trap.twin && <NamedFlag code={trap.twin} label="Was shown" />}
                    {renderTitle(title, trap.twin ? `You saw ${getCountryName(trap.twin)}.` : undefined)}
                </>
            );
        }
        if (!winner) return renderTitle('No token this round', 'Nobody found a flag.');
        const score = result.roundScores[winner.id] ?? 0;
        const isTied = Object.values(result.roundScores).filter((other) => other === score).length > winners.length;
        const found = `${score} of ${CONFIG.TARGET_COUNT}`;
        if (isTiebreaker) {
            return renderTitle(
                winners.length > 1 ? `${names} share the win` : `${names} wins the tiebreaker`,
                isTied ? `${found}, and locked in first.` : `${found}.`,
            );
        }
        if (result.isCleanSweep) {
            return (
                <>
                    <div className="flex shrink-0 gap-2">
                        {Array.from({ length: getTokensWon(result) }, (_, i) => (
                            <VictoryToken key={i} maskId={winner.maskId} className="w-34" />
                        ))}
                    </div>
                    {renderTitle('Clean sweep!', `Only ${winner.name} found all five.`)}
                </>
            );
        }
        return (
            <>
                <VictoryToken maskId={winner.maskId} className="w-40 shrink-0" />
                {winners.length > 1
                    ? renderTitle(
                          winners.length === 2
                              ? `A token each for ${names}`
                              : `A token each for ${winners.length} of you`,
                          `${found}, and nobody locked in.`,
                      )
                    : renderTitle(
                          `${winner.name} wins the round`,
                          isTied ? `${found}, and locked in first.` : `${found} right.`,
                      )}
            </>
        );
    };

    return (
        <div aria-live="polite" className="flex min-h-0 flex-1 items-center gap-6">
            {renderBeat()}
        </div>
    );
};

export default RevealMessage;
