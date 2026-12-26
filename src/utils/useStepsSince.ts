import { useEffect, useState } from 'react';

/**
 * How many steps have started: 1 once startAt is reached, then one more every stepMs, up to count.
 * For showing things one after another. startAt is on this device's clock, and null means not yet.
 */
export const useStepsSince = (startAt: number | null, stepMs = 0, count = 1) => {
    const [progress, setProgress] = useState({ startAt, steps: 0 });

    useEffect(() => {
        if (startAt === null) return;
        let timer: ReturnType<typeof setTimeout>;
        const wait = (steps: number) => {
            timer = setTimeout(update, Math.max(0, startAt + steps * stepMs - Date.now()));
        };
        const update = () => {
            const elapsed = Date.now() - startAt;
            const passed = elapsed < 0 ? 0 : stepMs === 0 ? count : Math.floor(elapsed / stepMs) + 1;
            const steps = Math.min(count, passed);
            setProgress({ startAt, steps });
            if (steps < count) wait(steps);
        };
        wait(0);
        return () => clearTimeout(timer);
    }, [startAt, stepMs, count]);

    // Steps counted for an earlier start don't apply to this one.
    return progress.startAt === startAt ? progress.steps : 0;
};
