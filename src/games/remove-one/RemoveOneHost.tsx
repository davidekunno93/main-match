import { useEffect, useState } from 'react';
import PlayerSeat from '@/components/PlayerSeat';
import TokenCount from '@/components/TokenCount';
import { cn } from '@/utils/cn';
import type { HostViewProps } from '../types';
import HandStrip from './components/HandStrip';
import FirstPlace from './components/FirstPlace';
import HostMessage from './components/HostMessage';
import NextRoundTimer from './components/NextRoundTimer';
import ShownCards from './components/ShownCards';
import {
    getCancelledCards,
    getPublicState,
    isWaitingFor,
    TOKEN_POINTS,
    type PublicSeat,
    type RemoveOneAction,
    type RemoveOneSettings,
    type RemoveOneState,
} from './logic';
import './remove-one.css';

/** How long to hold a round for players who have lost connection, once everyone else is ready. */
const AWAY_GRACE_MS = 15_000;
/** Lets the cards finish turning first. Matches remove-one-verdict in the CSS, so phones don't give it away. */
const RESULT_DELAY_MS = 1500;
const TURN_STAGGER_MS = 120;

const RemoveOneHost = ({
    state,
    settings,
    players,
    dispatch,
}: HostViewProps<RemoveOneSettings, RemoveOneState, RemoveOneAction>) => {
    const [resultShownFor, setResultShownFor] = useState<number>();
    // Drawn from what phones may see, so this shared screen can't show a secret.
    const view = getPublicState(state);
    const { stage, round, endsAt, winnerId } = view;
    const isResultShown = stage === 'reveal' && resultShownFor === round;

    useEffect(() => {
        if (endsAt === null) return;
        const timer = setTimeout(() => dispatch({ type: 'timeUp' }), Math.max(0, endsAt - Date.now()));
        return () => clearTimeout(timer);
    }, [endsAt, dispatch]);

    useEffect(() => {
        if (stage !== 'reveal') return;
        const timer = setTimeout(() => setResultShownFor(round), RESULT_DELAY_MS);
        return () => clearTimeout(timer);
    }, [stage, round]);

    const waitingFor = players.filter((player) => isWaitingFor(view, player.id));
    const isOnlyWaitingForAway = waitingFor.length > 0 && waitingFor.every((player) => !player.isConnected);
    useEffect(() => {
        if (!isOnlyWaitingForAway) return;
        const timer = setTimeout(() => dispatch({ type: 'skipAway' }), AWAY_GRACE_MS);
        return () => clearTimeout(timer);
    }, [isOnlyWaitingForAway, stage, round, dispatch]);

    const isFinalRound = round === settings.rounds;
    const isPicking = stage === 'showing' || stage === 'playing';
    const cancelledCards = getCancelledCards(view.seats);
    const isSmallTable = players.length <= 4;
    const columnsClass = cn('flex w-[108rem] justify-center', isSmallTable ? 'gap-30' : 'gap-2');

    /** Until the result is shown, the winner's score must not give it away. */
    const getTotals = (id: string, seat: PublicSeat) => {
        const isPending = id === winnerId && !isResultShown;
        return isPending
            ? { points: seat.points - (seat.played ?? 0) - TOKEN_POINTS, tokens: seat.tokens - 1 }
            : { points: seat.points, tokens: seat.tokens };
    };

    const pointsById = Object.fromEntries(
        Object.entries(view.seats).map(([id, seat]) => [id, getTotals(id, seat).points]),
    );
    const topPoints = Math.max(...Object.values(pointsById));
    const leaders = topPoints > 0 ? players.filter((player) => pointsById[player.id] === topPoints) : [];

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <header className="flex h-36 shrink-0 items-center justify-center surface-day">
                <div className="grid w-[108rem] grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] items-center gap-8 whitespace-nowrap">
                    <h1 className="font-display text-8xl leading-none font-extrabold">
                        {isFinalRound ? 'Final round' : `Round ${round}`}
                    </h1>
                    <FirstPlace leaders={leaders} points={topPoints} />
                    <p className="col-start-3 text-right text-[2.75rem] leading-none font-bold">
                        {isPicking && `${players.length - waitingFor.length} of ${players.length} ready`}
                        {isResultShown && endsAt !== null && (
                            <NextRoundTimer
                                key={endsAt}
                                endsAt={endsAt}
                                label={isFinalRound ? 'Results in' : 'Next round in'}
                            />
                        )}
                        {!isPicking && !isResultShown && !isFinalRound && `${settings.rounds - round} to go`}
                    </p>
                </div>
            </header>

            <div className="flex min-h-56 flex-[17] items-center justify-center surface-felt shadow-[inset_0_0.5rem_0_var(--color-felt-deep)]">
                <div className={columnsClass}>
                    {players.map((player, i) => {
                        const seat = view.seats[player.id];
                        if (!seat) return null;
                        return (
                            <div key={player.id} className="flex w-52 justify-center">
                                <ShownCards
                                    stage={stage}
                                    seat={seat}
                                    isResultShown={isResultShown}
                                    isWinner={player.id === winnerId}
                                    isCancelled={seat.played !== null && cancelledCards.includes(seat.played)}
                                    turnDelayMs={i * TURN_STAGGER_MS}
                                    className={isSmallTable ? 'text-[8rem]' : 'text-[6rem]'}
                                />
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="flex shrink-0 justify-center py-3 surface-day">
                <ul className={columnsClass}>
                    {players.map((player) => {
                        const seat = view.seats[player.id];
                        if (!seat) return null;
                        const { points, tokens } = getTotals(player.id, seat);
                        return (
                            <li key={player.id} className="relative">
                                {leaders.includes(player) && (
                                    <span className="absolute top-0 left-0 z-10 bg-brass px-2.5 pt-1 pb-2 text-[1.75rem] leading-none font-bold text-ink">
                                        1st
                                    </span>
                                )}
                                <PlayerSeat
                                    player={player}
                                    className={cn(
                                        isResultShown &&
                                            player.id === winnerId &&
                                            'shadow-[0_0_0_0.5rem_var(--color-brass)]',
                                    )}
                                >
                                    <span className="flex h-13 items-center justify-center gap-3 text-brass">
                                        <span className="-translate-y-1 font-display text-[3.25rem] leading-none font-bold">
                                            <span className="sr-only">Points: </span>
                                            {points}
                                        </span>
                                        <TokenCount count={tokens} maxShown={2} className="text-[2.25rem]" />
                                    </span>
                                    {seat.hand && <HandStrip hand={seat.hand} locked={seat.locked} />}
                                    <span className="mt-1 text-[1.75rem] leading-none font-semibold">
                                        {isPicking && !seat.isSittingOut && (seat.isReady ? 'Ready' : 'Choosing…')}
                                        {seat.isSittingOut && 'Sitting out'}
                                        {!isPicking &&
                                            !seat.isSittingOut &&
                                            (isResultShown && seat.isReady ? 'Ready' : '\u00a0')}
                                    </span>
                                </PlayerSeat>
                            </li>
                        );
                    })}
                </ul>
            </div>

            <div className="flex min-h-0 flex-[17] items-center justify-center surface-night">
                <HostMessage view={view} players={players} isResultShown={isResultShown} />
            </div>
        </div>
    );
};

export default RemoveOneHost;
