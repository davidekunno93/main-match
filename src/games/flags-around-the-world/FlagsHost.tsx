import { useEffect } from 'react';
import Clock from '@/components/Clock';
import NextRoundTimer from '@/components/NextRoundTimer';
import ScoreStrip from '@/components/ScoreStrip';
import TokenTally from '@/components/TokenTally';
import { joinNames } from '@/utils/joinNames';
import { formatChange } from '@/utils/points';
import { useSecondsLeft } from '@/utils/useSecondsLeft';
import { useStepsSince } from '@/utils/useStepsSince';
import type { HostViewProps } from '../types';
import FlagSequence from './components/FlagSequence';
import FoundFlags from './components/FoundFlags';
import HostGrid from './components/HostGrid';
import RevealMessage, { type RevealBeat } from './components/RevealMessage';
import { useFlagsLoaded } from './flagImages';
import {
    CONFIG,
    getPlayingIds,
    getPublicState,
    getRevealBeats,
    getRoundTitle,
    getTokensWon,
    getTotal,
    getTrap,
    type FlagsAction,
    type FlagsSettings,
    type FlagsState,
} from './logic';

/** How long to hold a round for players who have lost connection, once everyone else is locked in. */
const AWAY_GRACE_MS = 15_000;

const AnswerClock = ({ endsAt }: { endsAt: number }) => (
    <Clock secondsLeft={useSecondsLeft(endsAt)} totalSeconds={CONFIG.ANSWER_TIME_LIMIT_MS / 1000} />
);

const Countdown = ({ endsAt }: { endsAt: number }) => (
    <span role="timer" className="font-display text-[20rem] leading-none font-extrabold">
        {Math.max(1, useSecondsLeft(endsAt))}
    </span>
);

const FlagsHost = ({ state, settings, players, dispatch }: HostViewProps<FlagsSettings, FlagsState, FlagsAction>) => {
    // Drawn from what phones may see, so this shared screen can't show a secret. Only FlagSequence gets more.
    const view = getPublicState(state);
    const { stage, round, endsAt, grid, result, seats, tiebreakIds } = view;
    const isTiebreaker = tiebreakIds.length > 0;
    const title = getRoundTitle(view, settings.rounds);

    const areFlagsLoaded = useFlagsLoaded();
    const isHeld = stage === 'intro' && !areFlagsLoaded;
    useEffect(() => {
        if (isHeld) return;
        const timer = setTimeout(() => dispatch({ type: 'timeUp', endsAt }), Math.max(0, endsAt - Date.now()));
        return () => clearTimeout(timer);
    }, [endsAt, isHeld, dispatch]);

    const playingIds = getPlayingIds(view);
    const waitingFor =
        stage === 'answering'
            ? players.filter((player) => playingIds.includes(player.id) && !seats[player.id]?.hasLockedIn)
            : [];
    const isOnlyWaitingForAway = waitingFor.length > 0 && waitingFor.every((player) => !player.isConnected);
    useEffect(() => {
        if (!isOnlyWaitingForAway) return;
        const timer = setTimeout(() => dispatch({ type: 'skipAway' }), AWAY_GRACE_MS);
        return () => clearTimeout(timer);
    }, [isOnlyWaitingForAway, round, dispatch]);

    const trap = result && getTrap(result);
    const beats = result && getRevealBeats(result);
    const revealedAt = endsAt - CONFIG.REVEAL_MS;
    const flagsShown = useStepsSince(beats && revealedAt + beats.flagsAt, beats?.flagStepMs, CONFIG.TARGET_COUNT);
    const isTrapReached = useStepsSince(beats && revealedAt + beats.trapAt) > 0;
    const isTokenReached = useStepsSince(beats && revealedAt + beats.tokenAt) > 0;

    if (stage === 'tally') {
        return <TokenTally players={players} seats={seats} tokenValue={CONFIG.TOKEN_POINT_VALUE} endsAt={endsAt} />;
    }
    if (stage === 'memorize') {
        return (
            <FlagSequence
                sequence={state.sequence}
                repeats={settings.repeats}
                startsAt={endsAt - CONFIG.SEQUENCE_LENGTH * CONFIG.FLAG_DURATION_MS * settings.repeats}
                title={title}
            />
        );
    }
    if (stage === 'waiting') {
        return (
            <div className="flex flex-1 flex-col items-center justify-center gap-6 surface-night">
                <p className="text-[2.25rem] leading-none font-semibold">{title}</p>
                <h1 className="font-display text-[8rem] leading-none font-bold text-host">Remember the flags</h1>
                <Countdown endsAt={endsAt} />
            </div>
        );
    }

    const getNote = (id: string) => {
        if (isTiebreaker && !playingIds.includes(id)) return 'Watching';
        if (stage === 'answering') return seats[id]?.hasLockedIn ? 'Locked in' : 'Choosing…';
        return result && isTokenReached ? formatChange(result.roundScores[id] ?? 0) : '';
    };
    const scoreRows = players.flatMap((player) => {
        const seat = seats[player.id];
        if (!seat) return [];
        const isWinner = result?.winnerIds.includes(player.id) ?? false;
        // This round's points and token must not show before the TV gives them out.
        const isPending = result !== null && !isTiebreaker && !isTokenReached;
        const points = seat.points - (isPending ? (result.roundScores[player.id] ?? 0) : 0);
        const tokens = seat.tokens - (isPending && isWinner ? getTokensWon(result) : 0);
        const isTiebreakWon = isTiebreaker && isWinner && isTokenReached;
        return [
            {
                player,
                points,
                tokens,
                // Winning the tiebreaker adds no points, but leaves only the winner first.
                total: getTotal({ points, tokens }) + (isTiebreakWon ? 1 : 0),
                isWinner: isWinner && isTokenReached,
                note: getNote(player.id),
            },
        ];
    });
    const strip = <ScoreStrip rows={scoreRows} />;

    if (!grid) {
        const tied = players.filter((player) => tiebreakIds.includes(player.id));
        return (
            <div className="flex min-h-0 flex-1 flex-col">
                <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 text-center surface-felt">
                    <h1 className="font-display text-[8rem] leading-none font-extrabold">{title}</h1>
                    <Countdown endsAt={endsAt} />
                    <p className="text-[2.75rem] leading-none font-bold">
                        {isTiebreaker
                            ? `${joinNames(tied)}: this one decides it`
                            : 'Watch closely. Ten flags are coming.'}
                    </p>
                </div>
                {strip}
            </div>
        );
    }

    const correct = result ? result.targets.slice(0, flagsShown) : [];
    const getBeat = (): RevealBeat => {
        if (isTokenReached) return 'token';
        return isTrapReached && trap ? 'trap' : 'flags';
    };
    const beat = getBeat();
    const isLastRound = isTiebreaker || round === settings.rounds;

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex min-h-0 flex-1">
                <div className="flex w-[68rem] shrink-0 items-center justify-center py-5 surface-felt">
                    <HostGrid grid={grid} correct={correct} trap={beat === 'trap' && trap ? trap.flag : null} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-4 py-5 pr-14 pl-10 surface-night">
                    <header className="flex items-end justify-between whitespace-nowrap">
                        <h1 className="font-display text-[4.5rem] leading-none font-extrabold">{title}</h1>
                        <p className="text-[2rem] leading-none font-bold">
                            {result && isTokenReached ? (
                                <NextRoundTimer
                                    endsAt={endsAt}
                                    label={isLastRound ? 'Final scores in' : 'Next round in'}
                                />
                            ) : (
                                !isLastRound && `of ${settings.rounds}`
                            )}
                        </p>
                    </header>
                    {result ? (
                        <>
                            <RevealMessage
                                beat={beat}
                                result={result}
                                trap={trap}
                                players={players}
                                isTiebreaker={isTiebreaker}
                            />
                            <FoundFlags flags={correct} picks={result.picks} players={players} />
                        </>
                    ) : (
                        <div className="flex min-h-0 flex-1 flex-col justify-center gap-10">
                            <AnswerClock endsAt={endsAt} />
                            <p className="font-display text-[4.5rem] leading-none font-bold text-balance text-host">
                                Find the five you saw
                            </p>
                            <p className="text-[2.5rem] leading-[1.15] font-bold">
                                {isOnlyWaitingForAway
                                    ? `Giving ${joinNames(waitingFor)} a moment to come back.`
                                    : `${playingIds.length - waitingFor.length} of ${playingIds.length} locked in`}
                            </p>
                        </div>
                    )}
                </div>
            </div>
            {strip}
        </div>
    );
};

export default FlagsHost;
