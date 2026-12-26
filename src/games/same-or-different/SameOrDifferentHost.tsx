import { useEffect } from 'react';
import Clock from '@/components/Clock';
import NextRoundTimer from '@/components/NextRoundTimer';
import ScoreStrip from '@/components/ScoreStrip';
import TokenTally from '@/components/TokenTally';
import { useSecondsLeft } from '@/utils/useSecondsLeft';
import { useStepsSince } from '@/utils/useStepsSince';
import type { HostViewProps } from '../types';
import EventBanner from './components/EventBanner';
import HostBoard from './components/HostBoard';
import RoundVerdict, { type RevealBeat } from './components/RoundVerdict';
import TripletList from './components/TripletList';
import {
    CONFIG,
    getPublicState,
    getRevealBeats,
    getTokensWon,
    getTotal,
    type SameOrDifferentAction,
    type SameOrDifferentSettings,
    type SameOrDifferentState,
} from './logic';
import './same-or-different.css';

const EVENT_MS = 2200;

const HuntClock = ({ endsAt }: { endsAt: number }) => (
    <Clock secondsLeft={useSecondsLeft(endsAt)} totalSeconds={CONFIG.ROUND_TIME_LIMIT_MS / 1000} />
);

type LockoutTimerProps = {
    playerId: string;
    lockedUntil: number;
    dispatch: (action: SameOrDifferentAction) => void;
};

/** Lets one player back in. Draws nothing. */
const LockoutTimer = ({ playerId, lockedUntil, dispatch }: LockoutTimerProps) => {
    useEffect(() => {
        const unlock = () => dispatch({ type: 'unlock', playerId, lockedUntil });
        const timer = setTimeout(unlock, Math.max(0, lockedUntil - Date.now()));
        return () => clearTimeout(timer);
    }, [playerId, lockedUntil, dispatch]);

    return null;
};

const SameOrDifferentHost = ({
    state,
    settings,
    players,
    dispatch,
}: HostViewProps<SameOrDifferentSettings, SameOrDifferentState, SameOrDifferentAction>) => {
    // Drawn from what phones may see, so this shared screen can't show a secret.
    const view = getPublicState(state);
    const { stage, round, endsAt, board, found, lastEvent, result, seats } = view;
    const isFinalRound = round === settings.rounds;

    useEffect(() => {
        const timer = setTimeout(() => dispatch({ type: 'timeUp', endsAt }), Math.max(0, endsAt - Date.now()));
        return () => clearTimeout(timer);
    }, [endsAt, dispatch]);

    const isEventOver = useStepsSince(lastEvent && lastEvent.at + EVENT_MS) > 0;
    const event = isEventOver ? null : lastEvent;

    const missed = result?.missedTriplets ?? [];
    const { missedAt, missedStepMs, tokenAt } = getRevealBeats(missed.length);
    const revealedAt = stage === 'reveal' ? endsAt - CONFIG.REVEAL_MS : null;
    const missedShown = useStepsSince(
        revealedAt === null ? null : revealedAt + missedAt,
        missedStepMs,
        Math.max(1, missed.length),
    );
    const isTokenAwarded = useStepsSince(revealedAt === null ? null : revealedAt + tokenAt) > 0;

    if (stage === 'tally') {
        return <TokenTally players={players} seats={seats} tokenValue={CONFIG.TOKEN_POINT_VALUE} endsAt={endsAt} />;
    }

    const scoreRows = players.flatMap((player) => {
        const seat = seats[player.id];
        if (!seat) return [];
        const isWinner = result?.tokenWinnerId === player.id;
        // The new token must not show before it is given out.
        const tokens = seat.tokens - (isWinner && !isTokenAwarded ? getTokensWon(result) : 0);
        const total = getTotal({ points: seat.points, tokens });
        return [{ player, points: seat.points, tokens, total, isWinner: isWinner && isTokenAwarded }];
    });

    const getBeat = (): RevealBeat => {
        if (isTokenAwarded) return 'token';
        return missedShown > 0 ? 'missed' : 'reason';
    };
    const currentMissed = (!isTokenAwarded && missed[missedShown - 1]) || null;

    const getOutlined = () => {
        if (stage === 'reveal') return currentMissed && { positions: currentMissed, ring: 'brass' as const };
        if (!event || event.type === 'wrongComplete') return null;
        return { positions: event.positions, ring: event.type === 'found' ? ('brass' as const) : ('ember' as const) };
    };

    const renderPanel = () => {
        if (result) return <RoundVerdict beat={getBeat()} result={result} players={players} />;
        if (!board) {
            return (
                <p className="font-display text-[5rem] leading-none font-bold text-balance text-host">
                    Three tiles. For shape, color and background: all the same, or all different.
                </p>
            );
        }
        return (
            <>
                <HuntClock endsAt={endsAt} />
                <div className="flex h-40 items-center">
                    <div className="flex-1">
                        <EventBanner
                            event={event}
                            board={board}
                            isCompleteBlocked={view.isCompleteBlocked}
                            players={players}
                        />
                    </div>
                </div>
            </>
        );
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            {Object.entries(seats).map(
                ([playerId, { lockedUntil }]) =>
                    lockedUntil !== null && (
                        <LockoutTimer
                            key={playerId}
                            playerId={playerId}
                            lockedUntil={lockedUntil}
                            dispatch={dispatch}
                        />
                    ),
            )}
            <div className="flex min-h-0 flex-1">
                <div className="flex w-[58rem] shrink-0 items-center justify-center py-6 surface-felt">
                    <HostBoard
                        board={board}
                        showLetters={settings.showLetters}
                        outlined={getOutlined()}
                        startsAt={endsAt}
                    />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-6 py-6 pr-24 pl-12 surface-night">
                    <header className="flex items-end justify-between whitespace-nowrap">
                        <h1 className="font-display text-[5.5rem] leading-none font-extrabold">
                            {isFinalRound ? 'Final round' : `Round ${round}`}
                        </h1>
                        <p className="text-[2.5rem] leading-none font-bold">
                            {isTokenAwarded ? (
                                <NextRoundTimer
                                    endsAt={endsAt}
                                    label={isFinalRound ? 'Final scores in' : 'Next round in'}
                                />
                            ) : (
                                !isFinalRound && `of ${settings.rounds}`
                            )}
                        </p>
                    </header>
                    <div className="flex min-h-0 flex-1 flex-col justify-center gap-4">{renderPanel()}</div>
                    {board && (
                        <TripletList
                            found={found}
                            missed={missed.slice(0, missedShown)}
                            current={currentMissed}
                            players={players}
                        />
                    )}
                </div>
            </div>
            <ScoreStrip rows={scoreRows} />
        </div>
    );
};

export default SameOrDifferentHost;
