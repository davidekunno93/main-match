import TallySummary from '@/components/TallySummary';
import TokenCount from '@/components/TokenCount';
import { formatPointsLabel } from '@/utils/points';
import type { ControllerViewProps } from '../types';
import Hunt from './components/Hunt';
import PhoneVerdict from './components/PhoneVerdict';
import {
    CONFIG,
    getTokensWon,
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
            return <TallySummary points={seat.points} tokenPoints={seat.tokens * CONFIG.TOKEN_POINT_VALUE} />;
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
