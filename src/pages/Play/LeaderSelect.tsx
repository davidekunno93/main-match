import Button from '@/components/Button';
import Triangle from '@/components/Triangle';
import { CATALOG } from '@/games/registry';
import { getUnavailableReason } from '@/room/joinRules';
import type { PublicRoom } from '@/room/types';

const ARROW_CLASS = 'grid h-24 place-items-center disabled:invisible';

type LeaderSelectProps = {
    room: PublicRoom;
    onMove: (step: 1 | -1) => void;
    onPick: (gameId: string) => void;
    onHandOver: () => void;
};

/** The remote for game selection. The TV follows along. */
const LeaderSelect = ({ room, onMove, onPick, onHandOver }: LeaderSelectProps) => {
    const index = CATALOG.findIndex((entry) => entry.id === room.highlightedGameId);
    const entry = CATALOG[index];
    if (!entry) return null;
    const unavailableReason = getUnavailableReason(room.players, entry.id);

    return (
        <div className="flex flex-1 flex-col gap-4.5">
            <h1 className="font-display text-5xl leading-none font-bold">Choose the game</h1>
            <div className="grid grid-cols-[3rem_minmax(0,1fr)_3rem] items-center gap-2.5">
                <button
                    type="button"
                    aria-label="Previous game"
                    disabled={index === 0}
                    onClick={() => onMove(-1)}
                    className={ARROW_CLASS}
                >
                    <Triangle direction="left" className="h-10.5 w-7" />
                </button>
                <div
                    aria-live="polite"
                    className="h-76.5 rounded-xl bg-bone p-2.25 text-ink shadow-[0_6px_0_var(--color-shade)]"
                >
                    <div className="flex h-full flex-col items-center justify-between rounded border-2 border-ink px-1.5 pt-3.5 pb-3">
                        <img src={entry.cardArt} alt="" className="size-44" />
                        <h2 className="font-display text-[2.5rem] leading-none font-bold whitespace-nowrap">
                            {entry.name}
                        </h2>
                        <p className="text-lg leading-none font-semibold">
                            {index + 1} of {CATALOG.length}
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    aria-label="Next game"
                    disabled={index === CATALOG.length - 1}
                    onClick={() => onMove(1)}
                    className={ARROW_CLASS}
                >
                    <Triangle direction="right" className="h-10.5 w-7" />
                </button>
            </div>
            <p className="mt-2 text-xl leading-snug">{entry.howToPlay}</p>
            <div className="mt-auto flex flex-col gap-4.5">
                <Button disabled={unavailableReason !== null} onClick={() => onPick(entry.id)}>
                    {unavailableReason ?? `Play ${entry.name}`}
                </Button>
                {room.players.length > 1 && (
                    <Button variant="secondary" onClick={onHandOver}>
                        Change main player
                    </Button>
                )}
            </div>
        </div>
    );
};

export default LeaderSelect;
