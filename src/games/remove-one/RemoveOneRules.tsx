import token from '@/assets/tokens/small.svg';
import './rules.css';

const HANDS = [
    { x: 24, played: 2, removed: 5, isWinner: false },
    { x: 252, played: 2, removed: 6, isWinner: false },
    { x: 480, played: 3, removed: 7, isWinner: true },
];

const Card = ({ value }: { value: number }) => (
    <>
        <rect width="92" height="130" rx="7" fill="var(--color-bone)" stroke="var(--color-ink)" strokeWidth="5" />
        <rect x="8" y="8" width="76" height="114" rx="2" fill="none" stroke="var(--color-ink)" strokeWidth="2" />
        <text x="46" y="95" textAnchor="middle" fill="var(--color-ink)" className="font-display text-[104px] font-bold">
            {value}
        </text>
    </>
);

/** Three players each remove one card. The matching twos cancel out, so the three wins a token. */
const RemoveOneRules = () => (
    <svg viewBox="0 0 700 390" className="size-full">
        {HANDS.map(({ x, played, removed, isWinner }) => (
            <g key={x} transform={`translate(${x} 180)`}>
                <g className="remove-one-rules-removed">
                    <g transform="translate(104 0)">
                        <Card value={removed} />
                    </g>
                </g>
                <g className={isWinner ? 'remove-one-rules-winner' : undefined}>
                    {isWinner && (
                        <rect
                            className="remove-one-rules-result"
                            x="-9"
                            y="-9"
                            width="110"
                            height="148"
                            rx="13"
                            fill="var(--color-brass)"
                        />
                    )}
                    <Card value={played} />
                </g>
                {isWinner ? (
                    <g transform="translate(46 -90)">
                        <image
                            className="remove-one-rules-token"
                            href={token}
                            x="-62"
                            y="-63"
                            width="124"
                            height="126"
                        />
                    </g>
                ) : (
                    <path
                        className="remove-one-rules-strike"
                        fill="var(--color-ember)"
                        transform="scale(0.5)"
                        d="M-10 230 46 159 92 118 100 120 198 24 140 99 98 139 88 136Z"
                    />
                )}
            </g>
        ))}
    </svg>
);

export default RemoveOneRules;
