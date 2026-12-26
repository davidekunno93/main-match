import { formatPoints } from '@/utils/points';

type TallySummaryProps = {
    points: number;
    /** What the player's tokens are worth together. */
    tokenPoints: number;
};

/** A phone's own sum, while the TV shows TokenTally. */
const TallySummary = ({ points, tokenPoints }: TallySummaryProps) => (
    <div className="my-auto flex flex-col items-center gap-6 pb-4 text-center">
        <h1 className="font-display text-5xl leading-none font-bold text-balance">Adding up the tokens</h1>
        <dl className="grid w-60 grid-cols-[1fr_auto] gap-y-2 text-[1.375rem] font-semibold">
            <dt className="text-left">Points</dt>
            <dd className="text-right">{formatPoints(points)}</dd>
            <dt className="text-left">Victory tokens</dt>
            <dd className="text-right">+{tokenPoints}</dd>
            <dt className="border-t-2 border-slab pt-2 text-left">Total</dt>
            <dd className="border-t-2 border-slab pt-2 text-right text-brass">{formatPoints(points + tokenPoints)}</dd>
        </dl>
        <p className="text-xl leading-snug text-host">Watch the main screen.</p>
    </div>
);

export default TallySummary;
