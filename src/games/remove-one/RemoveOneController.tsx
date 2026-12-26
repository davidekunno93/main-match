import TokenCount from '@/components/TokenCount';
import type { ControllerViewProps } from '../types';
import HiddenPair from './components/HiddenPair';
import PlayOne from './components/PlayOne';
import RoundVerdict from './components/RoundVerdict';
import ShowTwo from './components/ShowTwo';
import {
    isWaitingFor,
    type RemoveOneAction,
    type RemoveOnePrivate,
    type RemoveOnePublic,
    type RemoveOneSettings,
} from './logic';
import './remove-one.css';

const RemoveOneController = ({
    state,
    privateState,
    settings,
    players,
    me,
    dispatch,
}: ControllerViewProps<RemoveOneSettings, RemoveOnePublic, RemoveOnePrivate, RemoveOneAction>) => {
    const seat = state.seats[me.id];
    if (!seat) return null;
    const { stage, round, winnerId } = state;
    const { hand, locked, pair, played } = privateState;
    const isFinalRound = round === settings.rounds;

    const renderWaiting = (title: string, hidden: number[] | null) => {
        const names = players.filter((player) => isWaitingFor(state, player.id)).map((player) => player.name);
        return (
            <div className="my-auto flex flex-col items-center gap-7 pb-4 text-center">
                <h1 className="font-display text-5xl leading-none font-bold text-balance">{title}</h1>
                {hidden && <HiddenPair pair={hidden} played={played} />}
                <p role="status" className="text-xl leading-snug text-host">
                    {names.length > 0 ? `Waiting for ${names.join(', ')}` : 'Watch the main screen.'}
                </p>
            </div>
        );
    };

    const renderStage = () => {
        if (stage === 'reveal') {
            return (
                <RoundVerdict
                    key={round}
                    state={state}
                    players={players}
                    me={me}
                    isFinalRound={isFinalRound}
                    onReady={() => dispatch({ type: 'finishRound' })}
                />
            );
        }
        if (seat.isSittingOut) return renderWaiting("You're back next round", null);
        if (stage === 'pairs') return renderWaiting('What is everyone else holding?', null);
        if (stage === 'covered') return renderWaiting('Locked in', pair);
        if (stage === 'showing') {
            return pair ? (
                renderWaiting('Locked in', pair)
            ) : (
                <ShowTwo
                    key={round}
                    hand={hand}
                    locked={locked}
                    onShow={(cards) => dispatch({ type: 'showCards', cards })}
                />
            );
        }
        if (!pair) return null;
        return played === null ? (
            <PlayOne key={round} pair={pair} onPlay={(card) => dispatch({ type: 'playCard', card })} />
        ) : (
            renderWaiting('Locked in', pair)
        );
    };

    // The new total would give the result away before the TV does.
    const isMyWin = stage === 'reveal' && winnerId === me.id;

    return (
        <div className="flex flex-1 flex-col gap-5">
            <div className="flex items-center justify-between text-lg font-semibold">
                <span>{isFinalRound ? 'Final round' : `Round ${round} of ${settings.rounds}`}</span>
                <span key={isMyWin ? 'won' : 'total'} className={isMyWin ? 'remove-one-verdict' : undefined}>
                    <span className="flex items-center gap-2.5">
                        <TokenCount count={seat.tokens} maxShown={3} className="text-[1.75rem]" />
                        {seat.points} {seat.points === 1 ? 'point' : 'points'}
                    </span>
                </span>
            </div>
            {renderStage()}
        </div>
    );
};

export default RemoveOneController;
