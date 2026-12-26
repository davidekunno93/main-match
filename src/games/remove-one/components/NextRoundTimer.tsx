import { useEffect, useState } from 'react';

type NextRoundTimerProps = {
    endsAt: number;
    /** Comes before the seconds, e.g. "Next round in". */
    label: string;
};

const getSecondsLeft = (endsAt: number) => Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));

/** Plain, unlike Clock: nobody has to hurry here. */
const NextRoundTimer = ({ endsAt, label }: NextRoundTimerProps) => {
    const [seconds, setSeconds] = useState(() => getSecondsLeft(endsAt));

    useEffect(() => {
        const timer = setInterval(() => setSeconds(getSecondsLeft(endsAt)), 250);
        return () => clearInterval(timer);
    }, [endsAt]);

    return (
        <>
            {label} <span className="inline-block min-w-[2ch] text-left tabular-nums">{seconds}</span>
        </>
    );
};

export default NextRoundTimer;
