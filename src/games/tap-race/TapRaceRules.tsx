import './rules.css';

/** One thumb taps faster than the other, and its bar pulls ahead. */
const TapRaceRules = () => (
    <svg viewBox="0 0 700 390" className="size-full">
        {[
            { x: 40, speed: 'fast', fill: 'var(--color-felt-lit)' },
            { x: 400, speed: 'slow', fill: 'var(--color-card-worn)' },
        ].map(({ x, speed, fill }) => (
            <g key={speed} transform={`translate(${x} 0)`}>
                <path fill="var(--color-ink)" d="M30 60h130v290H30Z" />
                <path fill="var(--color-night)" d="M42 82h106v240H42Z" />
                <path fill="var(--color-shade)" d="M56 218h78v82H56Z" />
                <path className={`tap-race-button tap-race-${speed}`} fill={fill} d="M56 206h78v82H56Z" />
                <path
                    className={`tap-race-thumb tap-race-${speed}`}
                    fill="var(--color-brass)"
                    stroke="var(--color-ink)"
                    strokeWidth="5"
                    d="M78 250l17-18 17 18v90H78Z"
                />
                <path fill="var(--color-card)" stroke="var(--color-ink)" strokeWidth="5" d="M196 62h50v286h-50Z" />
                <path className={`tap-race-bar tap-race-bar-${speed}`} fill={fill} d="M199 65h44v280h-44Z" />
            </g>
        ))}
    </svg>
);

export default TapRaceRules;
