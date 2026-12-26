import ShapeTile from './components/ShapeTile';
import { EXAMPLE_BOARD } from './example';
import './rules.css';

const TILES = [EXAMPLE_BOARD[3]!, EXAMPLE_BOARD[6]!, EXAMPLE_BOARD[7]!];
const CHECKS = [
    { label: 'Shape', verdict: 'all different' },
    { label: 'Color', verdict: 'all the same' },
    { label: 'Background', verdict: 'all different' },
];

/** Three tiles are checked one property at a time, and pass. Sized in cqw, so it fits whatever frame it is given. */
const SameOrDifferentRules = () => (
    <div className="@container size-full">
        <div className="flex h-full flex-col items-center justify-center gap-[6cqw]">
            <div className="flex gap-[5cqw]">
                {TILES.map((tile, i) => (
                    <span key={i} className="relative block w-[23cqw]">
                        <span className="same-or-different-rules-ring absolute -inset-[1.6cqw] bg-brass" />
                        <ShapeTile tile={tile} className="relative w-full" />
                    </span>
                ))}
            </div>
            <dl className="grid grid-cols-3 gap-[2cqw] text-center">
                {CHECKS.map(({ label, verdict }) => (
                    <div key={label} className="same-or-different-rules-check w-[29cqw]">
                        <dt className="font-display text-[6.5cqw] leading-none font-bold">{label}</dt>
                        <dd className="mt-[1cqw] text-[4.8cqw] leading-none font-semibold">{verdict}</dd>
                    </div>
                ))}
            </dl>
        </div>
    </div>
);

export default SameOrDifferentRules;
