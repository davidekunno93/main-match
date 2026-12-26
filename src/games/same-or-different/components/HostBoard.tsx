import { useSecondsLeft } from '@/utils/useSecondsLeft';
import { describeTile, type Tile, type Triplet } from '../tiles';
import ShapeTile from './ShapeTile';

type HostBoardProps = {
    /** null before the round starts. */
    board: Tile[] | null;
    showLetters: boolean;
    outlined: { positions: Triplet; ring: 'brass' | 'ember' } | null;
    /** When the tiles appear. */
    startsAt: number;
};

const GRID_CLASS = 'grid aspect-square h-full grid-cols-3 grid-rows-3 gap-5';

const Countdown = ({ endsAt }: { endsAt: number }) => (
    <span className="absolute inset-0 grid place-items-center font-display text-[26rem] leading-none font-extrabold">
        <span className="-translate-y-[0.09em]">{Math.max(1, useSecondsLeft(endsAt))}</span>
    </span>
);

/** The nine tiles, or nine empty places while the round counts down. */
const HostBoard = ({ board, showLetters, outlined, startsAt }: HostBoardProps) => {
    if (!board) {
        return (
            <div role="timer" className={`relative ${GRID_CLASS}`}>
                {Array.from({ length: 9 }, (_, i) => (
                    <span key={i} aria-hidden className="bg-felt-hollow" />
                ))}
                <Countdown endsAt={startsAt} />
            </div>
        );
    }
    return (
        <ol className={GRID_CLASS}>
            {board.map((tile, i) => (
                <li key={i} aria-label={`${i + 1}, ${describeTile(tile)}`} className="min-h-0">
                    <ShapeTile
                        tile={tile}
                        position={i + 1}
                        hasLetter={showLetters}
                        ring={outlined?.positions.includes(i + 1) ? outlined.ring : null}
                        className="size-full"
                    />
                </li>
            ))}
        </ol>
    );
};

export default HostBoard;
