import { useState } from 'react';
import { CATALOG, getCatalogEntry } from '@/games/registry';
import { getUnavailableReason } from '@/room/joinRules';
import type { Room } from '@/room/types';
import GameCard from './GameCard';
import HostHeader from './HostHeader';
import LeaderStatus from './LeaderStatus';
import MoreGames from './MoreGames';

const VISIBLE_CARDS = 5;
// In rem, matching the card and gap sizes below.
const CARD_WIDTH = 18.75;
const CARD_GAP = 1.875;
const VIEW_WIDTH = 108;
/** Nudges the row so the first card clears the panel on the left. */
const LEFT_PANEL_CLEARANCE = 3.75;

const getOffset = (firstVisible: number) => {
    if (firstVisible === 0) return 0;
    const rowWidth = CATALOG.length * (CARD_WIDTH + CARD_GAP) - CARD_GAP;
    return Math.min(firstVisible * (CARD_WIDTH + CARD_GAP) - LEFT_PANEL_CLEARANCE, rowWidth - VIEW_WIDTH);
};

/** The cards scroll only when the highlight would leave the view, and then by one card at a time. */
const getFirstVisible = (current: number, highlighted: number) => {
    if (highlighted < current) return highlighted;
    return Math.max(current, highlighted - VISIBLE_CARDS + 1);
};

type GameSelectionProps = {
    room: Room;
    onCloseRoom: () => void;
};

/** The hub between games. The leader moves the highlight from their phone. */
const GameSelection = ({ room, onCloseRoom }: GameSelectionProps) => {
    const highlightedIndex = Math.max(
        0,
        CATALOG.findIndex((entry) => entry.id === room.highlightedGameId),
    );
    const [scrolledTo, setScrolledTo] = useState(0);
    const firstVisible = getFirstVisible(scrolledTo, highlightedIndex);
    if (firstVisible !== scrolledTo) setScrolledTo(firstVisible);

    const highlighted = getCatalogEntry(room.highlightedGameId);
    const hiddenOnRight = CATALOG.length - firstVisible - VISIBLE_CARDS;

    return (
        <>
            <HostHeader title="Choose the game" roomCode={room.code} onCloseRoom={onCloseRoom} />

            <div className="relative flex flex-[540] items-center justify-center overflow-clip surface-felt shadow-[inset_0_0.5rem_0_var(--color-felt-deep)]">
                <ul
                    className="flex w-[108rem] gap-7.5 transition-transform duration-300 ease-[cubic-bezier(.3,1,.4,1)] motion-reduce:transition-none"
                    style={{ transform: `translateX(-${getOffset(firstVisible)}rem)` }}
                >
                    {CATALOG.map((entry) => (
                        <li key={entry.id}>
                            <GameCard
                                entry={entry}
                                isHighlighted={entry.id === room.highlightedGameId}
                                unavailableReason={getUnavailableReason(room.players, entry.id)}
                            />
                        </li>
                    ))}
                </ul>
                <MoreGames side="left" count={firstVisible} />
                <MoreGames side="right" count={hiddenOnRight} />
            </div>

            <div className="flex flex-[324] items-center justify-center surface-night">
                <div className="grid w-[108rem] grid-cols-[1fr_26.875rem] items-center gap-24">
                    <div aria-live="polite" className="flex flex-col gap-4.5">
                        <h2 className="font-display text-8xl leading-[0.95] font-bold">{highlighted?.name}</h2>
                        <p className="max-w-[67.5rem] text-[2.5rem] leading-[1.3] text-pretty">
                            {highlighted?.howToPlay}
                        </p>
                    </div>
                    <LeaderStatus room={room} doing="is choosing" />
                </div>
            </div>
        </>
    );
};

export default GameSelection;
