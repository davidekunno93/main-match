import { useEffect, useState } from 'react';
import Clock from '@/components/Clock';
import PlayerSeat from '@/components/PlayerSeat';
import type { HostViewProps } from '../types';
import type { TapRaceAction, TapRaceSettings, TapRaceState } from './logic';

const TICK_MS = 100;

const TapRaceHost = ({
    state,
    settings,
    players,
    dispatch,
}: HostViewProps<TapRaceSettings, TapRaceState, TapRaceAction>) => {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const ticker = setInterval(() => setNow(Date.now()), TICK_MS);
        const timer = setTimeout(() => dispatch({ type: 'timeUp' }), Math.max(0, state.endsAt - Date.now()));
        return () => {
            clearInterval(ticker);
            clearTimeout(timer);
        };
    }, [state.endsAt, dispatch]);

    const secondsLeft = Math.max(0, Math.ceil((state.endsAt - now) / 1000));

    return (
        <div className="flex flex-1 flex-col items-center justify-center gap-16 surface-day">
            <h1 className="font-display text-[12.5rem] leading-[0.85] font-extrabold">Tap!</h1>
            <div className="w-[108rem]">
                <Clock secondsLeft={secondsLeft} totalSeconds={settings.durationSeconds} />
            </div>
            <ul className="flex w-[108rem] justify-center gap-3">
                {players.map((player) => (
                    <li key={player.id}>
                        <PlayerSeat player={player}>
                            <span className="font-display text-6xl leading-none font-bold text-brass">
                                {settings.hideScores ? '?' : state.taps[player.id]}
                            </span>
                        </PlayerSeat>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default TapRaceHost;
