import { useStepsSince } from '@/utils/useStepsSince';
import { CONFIG } from '../logic';
import Flag from './Flag';

type FlagSequenceProps = {
    sequence: string[];
    repeats: number;
    startsAt: number;
    title: string;
};

/** Plays the flags one at a time, with hard cuts. All are drawn from the start, so none is late. */
const FlagSequence = ({ sequence, repeats, startsAt, title }: FlagSequenceProps) => {
    const step = useStepsSince(startsAt, CONFIG.FLAG_DURATION_MS, sequence.length * repeats);
    const current = (step - 1) % sequence.length;
    const pass = Math.max(1, Math.ceil(step / sequence.length));

    return (
        <div className="flex min-h-0 flex-1 flex-col items-center gap-5 px-24 pt-6 pb-8 surface-night">
            <div className="flex w-full justify-between text-[2.25rem] leading-none font-semibold">
                <h1>{title}</h1>
                <p>
                    Pass {pass} of {repeats}
                </p>
            </div>
            <div className="relative aspect-4/3 min-h-0 flex-1">
                {sequence.map((code, i) => (
                    <span
                        key={code}
                        className="absolute inset-0 grid place-items-center"
                        style={{ visibility: i === current ? 'visible' : 'hidden' }}
                    >
                        <Flag code={code} className="h-full outline-[0.4rem]" />
                    </span>
                ))}
            </div>
        </div>
    );
};

export default FlagSequence;
