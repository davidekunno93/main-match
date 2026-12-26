import TokenCount from '@/components/TokenCount';
import type { ControllerViewProps } from '../types';
import Hunt from './components/Hunt';
import PhoneVerdict from './components/PhoneVerdict';
import { formatPoints, formatPointsLabel } from './format';
import {
    CONFIG,
    getTokensWon,
    getTotal,
    type SameOrDifferentAction,
    type SameOrDifferentPrivate,
    type SameOrDifferentPublic,
    type SameOrDifferentSettings,
} from './logic';
import './same-or-different.css';

const SameOrDifferentController = ({
    state,
    privateState,
    settings,
    players,
    me,
    dispatch,
}: ControllerViewProps<
    SameOrDifferentSettings,
    SameOrDifferentPublic,
    SameOrDifferentPrivate,
    SameOrDifferentAction
>) => {
    const { stage, round, board, result } = state;
    const seat = state.seats[me.id];
    if (!seat) return null;
    // The new token would give the result away before the TV does.
    const pendingTokens = stage === 'reveal' && result?.tokenWinnerId === me.id ? getTokensWon(result) : 0;

    const renderStage = () => {
        if (stage === 'tally') {
            return (
                <div className="my-auto flex flex-col items-center gap-6 pb-4 text-center">
                    <h1 className="font-display text-5xl leading-none font-bold text-balance">Adding up the tokens</h1>
                    <dl className="grid w-60 grid-cols-[1fr_auto] gap-y-2 text-[1.375rem] font-semibold">
                        <dt className="text-left">Points</dt>
                        <dd className="text-right">{formatPoints(seat.points)}</dd>
                        <dt className="text-left">Victory tokens</dt>
                        <dd className="text-right">+{seat.tokens * CONFIG.TOKEN_POINT_VALUE}</dd>
                        <dt className="border-t-2 border-slab pt-2 text-left">Total</dt>
                        <dd className="border-t-2 border-slab pt-2 text-right text-brass">
                            {formatPoints(getTotal(seat))}
                        </dd>
                    </dl>
                    <p className="text-xl leading-snug text-host">Watch the main screen.</p>
                </div>
            );
        }
        if (result) return <PhoneVerdict key={round} result={result} roundPoints={seat.roundPoints} me={me} />;
        if (!board) {
            return (
                <div className="my-auto flex flex-col items-center gap-6 pb-4 text-center">
                    <h1 className="font-display text-6xl leading-none font-bold">Get ready</h1>
                    <p className="text-[1.375rem] leading-snug text-host">
                        Find three tiles. Shape, color and background must each be all the same or all different.
                    </p>
                </div>
            );
        }
        return (
            <Hunt
                key={round}
                board={board}
                showLetters={settings.showLetters}
                isCompleteBlocked={state.isCompleteBlocked}
                isLockedOut={seat.lockedUntil !== null}
                feedback={privateState.feedback}
                players={players}
                onSubmit={(positions) => dispatch({ type: 'submitTriplet', round, positions })}
                onComplete={() => dispatch({ type: 'callComplete', round })}
            />
        );
    };

    return (
        <div className="flex flex-1 flex-col gap-2.5">
            <div className="flex items-center justify-between text-lg leading-7 font-semibold">
                <span>{round === settings.rounds ? 'Final round' : `Round ${round} of ${settings.rounds}`}</span>
                {stage !== 'tally' && (
                    <span className="flex items-center gap-2.5">
                        <TokenCount count={seat.tokens - pendingTokens} maxShown={3} className="text-[1.75rem]" />
                        {formatPointsLabel(seat.points)}
                    </span>
                )}
            </div>
            {renderStage()}
        </div>
    );
};

export default SameOrDifferentController;
