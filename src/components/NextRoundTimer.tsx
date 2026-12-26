import { useSecondsLeft } from '@/utils/useSecondsLeft';

type NextRoundTimerProps = {
    endsAt: number;
    /** Comes before the seconds, e.g. "Next round in". */
    label: string;
};

/** Plain, unlike Clock: nobody has to hurry here. */
const NextRoundTimer = ({ endsAt, label }: NextRoundTimerProps) => {
    const seconds = useSecondsLeft(endsAt);

    return (
        <>
            {label} <span className="inline-block min-w-[2ch] text-left tabular-nums">{seconds}</span>
        </>
    );
};

export default NextRoundTimer;
