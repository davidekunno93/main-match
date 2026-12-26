import { useEffect, useState } from 'react';

const getSecondsLeft = (endsAt: number) => Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));

/** Counts down to a time on this device's clock, so use it on the host, or with a time the phone set itself. */
export const useSecondsLeft = (endsAt: number) => {
    const [seconds, setSeconds] = useState(() => getSecondsLeft(endsAt));

    useEffect(() => {
        const timer = setInterval(() => setSeconds(getSecondsLeft(endsAt)), 200);
        return () => clearInterval(timer);
    }, [endsAt]);

    return seconds;
};
