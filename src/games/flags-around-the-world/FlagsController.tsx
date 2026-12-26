import { useState } from 'react';
import TallySummary from '@/components/TallySummary';
import TokenCount from '@/components/TokenCount';
import { joinNames } from '@/utils/joinNames';
import { formatPointsLabel } from '@/utils/points';
import { useSecondsLeft } from '@/utils/useSecondsLeft';
import type { ControllerViewProps } from '../types';
import Flag from './components/Flag';
import PhoneReveal from './components/PhoneReveal';
import PickFlags from './components/PickFlags';
import { useFlagsLoaded } from './flagImages';
import {
    CONFIG,
    getPlayingIds,
    getRoundTitle,
    type FlagsAction,
    type FlagsPrivate,
    type FlagsPublic,
    type FlagsSettings,
} from './logic';

type PhoneTimerProps = {
    endsAt: number;
    /** The page was opened after the grid came up, so when it arrived says nothing about the time left. */
    isLate: boolean;
};

/** The host decides when it ends. This counts from when the phone heard, since the two clocks can differ. */
const PhoneTimer = ({ endsAt, isLate }: PhoneTimerProps) => {
    const [ownEndsAt] = useState(() => Date.now() + CONFIG.ANSWER_TIME_LIMIT_MS);
    const seconds = useSecondsLeft(isLate ? Math.min(endsAt, ownEndsAt) : ownEndsAt);
    return (
        <span role="timer" className={seconds <= 10 ? 'text-ember-lit' : undefined}>
            {seconds} s
        </span>
    );
};

const FlagsController = ({
    state,
    privateState,
    settings,
    players,
    me,
    dispatch,
}: ControllerViewProps<FlagsSettings, FlagsPublic, FlagsPrivate, FlagsAction>) => {
    useFlagsLoaded();
    const { stage, round, grid, result, tiebreakIds, seats } = state;
    const [lateRound] = useState(stage === 'answering' ? round : null);
    const seat = seats[me.id];
    if (!seat) return null;
    const isTiebreaker = tiebreakIds.length > 0;
    const playingIds = getPlayingIds(state);
    const isPlaying = playingIds.includes(me.id);

    const renderMessage = (title: string, body: string) => (
        <div className="my-auto flex flex-col items-center gap-6 pb-4 text-center">
            <h1 className="font-display text-6xl leading-none font-bold text-balance">{title}</h1>
            <p className="text-[1.375rem] leading-snug text-host">{body}</p>
        </div>
    );

    const renderStage = () => {
        if (stage === 'tally') {
            return <TallySummary points={seat.points} tokenPoints={seat.tokens * CONFIG.TOKEN_POINT_VALUE} />;
        }
        if (!isPlaying) {
            const tied = players.filter((player) => tiebreakIds.includes(player.id));
            return renderMessage('Watch the main screen', `${joinNames(tied)} are playing for first place.`);
        }
        if (stage === 'memorize') return renderMessage('Watch the main screen', 'Remember as many flags as you can.');
        if (stage === 'waiting')
            return renderMessage('Remember the flags', 'You will pick the ones you saw in a moment.');
        if (result) return <PhoneReveal key={round} result={result} me={me} isTiebreaker={isTiebreaker} />;
        if (!grid) {
            return renderMessage(
                'Get ready',
                'Ten flags will flash past on the main screen. Then find the five you saw, here on your phone.',
            );
        }
        if (seat.hasLockedIn) {
            const names = players
                .filter((player) => playingIds.includes(player.id) && !seats[player.id]?.hasLockedIn)
                .map((player) => player.name);
            return (
                <div className="my-auto flex flex-col items-center gap-7 pb-4 text-center">
                    <h1 className="font-display text-5xl leading-none font-bold">Locked in</h1>
                    <ul className="grid w-full grid-cols-5 gap-1.5">
                        {privateState.selection.map((code) => (
                            <li key={code}>
                                <Flag code={code} className="w-full" />
                            </li>
                        ))}
                    </ul>
                    <p role="status" className="text-xl leading-snug text-host">
                        {names.length > 0 ? `Waiting for ${names.join(', ')}` : 'Watch the main screen.'}
                    </p>
                </div>
            );
        }
        return (
            <PickFlags
                key={round}
                grid={grid}
                initialPicks={privateState.selection}
                onChange={(flags) => dispatch({ type: 'updateSelection', round, flags })}
                onLockIn={(flags) => dispatch({ type: 'lockIn', round, flags })}
            />
        );
    };

    return (
        <div className="flex flex-1 flex-col gap-2.5">
            <div className="flex items-center justify-between text-lg leading-7 font-semibold">
                <span>{getRoundTitle(state, settings.rounds)}</span>
                {stage === 'answering' && <PhoneTimer endsAt={state.endsAt} isLate={lateRound === round} />}
                {/* A result would give itself away here before the TV tells it. */}
                {!result && (
                    <span className="flex items-center gap-2.5">
                        <TokenCount count={seat.tokens} maxShown={3} className="text-[1.75rem]" />
                        {formatPointsLabel(seat.points)}
                    </span>
                )}
            </div>
            {renderStage()}
        </div>
    );
};

export default FlagsController;
