import { cn } from '@/utils/cn';
import { VALUE_NAMES, type Tile } from '../tiles';
import './shape-tile.css';

/** Each shape is cut in two, one half lit, and drawn around 50, 55 to clear the number. */
const SHAPES = [
    { lit: 'M50 24 17 80H50Z', shaded: 'M50 24 83 80H50Z', outline: 'M50 24 17 80H83Z' },
    {
        lit: 'M50 27A28 28 0 0 0 50 83Z',
        shaded: 'M50 27A28 28 0 0 1 50 83Z',
        outline: 'M50 27A28 28 0 0 0 50 83A28 28 0 0 0 50 27Z',
    },
    { lit: 'M25 30H50V80H25Z', shaded: 'M50 30H75V80H50Z', outline: 'M25 30H75V80H25Z' },
] as const;
const COLOR_CLASSES = ['shape-tile-red', 'shape-tile-yellow', 'shape-tile-blue'] as const;
const BACKGROUNDS = ['var(--color-ink)', 'var(--color-white)', 'var(--shape-tile-gray)'] as const;

type ShapeTileProps = {
    tile: Tile;
    position?: number;
    /** Adds R, Y or B to the shape. */
    hasLetter?: boolean;
    /** Brass for a triplet or your own pick, ember for a mistake. */
    ring?: 'brass' | 'ember' | null;
    /** Set the size here. */
    className?: string;
};

/** Say what it shows in a label nearby, since the picture is hidden from screen readers. */
const ShapeTile = ({ tile, position, hasLetter = false, ring = null, className }: ShapeTileProps) => {
    const { lit, shaded, outline } = SHAPES[tile.shape];
    const line = tile.background === 0 ? 'var(--color-bone)' : 'var(--color-ink)';

    return (
        <svg
            aria-hidden
            viewBox="0 0 100 100"
            className={cn('block overflow-visible', COLOR_CLASSES[tile.color], className)}
        >
            {ring && (
                <rect
                    x="-5.5"
                    y="-5.5"
                    width="111"
                    height="111"
                    fill={ring === 'brass' ? 'var(--color-brass)' : 'var(--color-ember)'}
                />
            )}
            <rect width="100" height="100" fill="var(--color-ink)" />
            <rect x="2" y="2" width="96" height="96" fill={BACKGROUNDS[tile.background]} />
            <rect x="6" y="6" width="88" height="88" fill="none" stroke={line} strokeWidth="1.5" />
            <path d={lit} fill="var(--shape-tile-lit)" />
            <path d={shaded} fill="var(--shape-tile-shaded)" />
            <path d={outline} fill="none" stroke="var(--color-ink)" strokeWidth="2.5" strokeLinejoin="round" />
            {hasLetter && (
                <text
                    x="50"
                    y={tile.shape === 0 ? 74 : 64.5}
                    textAnchor="middle"
                    fill="var(--shape-tile-letter)"
                    className="text-[27px] font-bold"
                >
                    {VALUE_NAMES.color[tile.color][0]!.toUpperCase()}
                </text>
            )}
            {position !== undefined && (
                <text x="11" y="26" fill={line} className="text-[20px] font-bold">
                    {position}
                </text>
            )}
        </svg>
    );
};

export default ShapeTile;
