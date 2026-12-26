import PlayerMask from '@/components/PlayerMask';
import type { Player } from '@/room/types';
import { formatChange } from '@/utils/points';
import { CONFIG, type LastEvent } from '../logic';
import { explainMistake, formatTriplet, type Tile } from '../tiles';

type EventBannerProps = {
    /** null once it has been up long enough. */
    event: LastEvent | null;
    board: Tile[];
    isCompleteBlocked: boolean;
    players: Player[];
};

/** The latest answer, for about two seconds. In between it repeats what everyone is looking for. */
const EventBanner = ({ event, board, isCompleteBlocked, players }: EventBannerProps) => {
    const player = event && players.find(({ id }) => id === event.playerId);

    const getMessage = () => {
        switch (event?.type) {
            case 'found':
                return {
                    title: `: ${formatTriplet(event.positions)}`,
                    body: '',
                    points: CONFIG.CORRECT_TRIPLET_POINTS,
                };
            case 'wrong':
                return {
                    title: `: ${formatTriplet(event.positions)}`,
                    body: explainMistake(event.positions.map((position) => board[position - 1]!)).join('. '),
                    points: CONFIG.WRONG_TRIPLET_POINTS,
                };
            case 'wrongComplete':
                return {
                    title: ' called Complete',
                    body: "But there's more to find!",
                    points: CONFIG.WRONG_COMPLETE_POINTS,
                };
        }
    };
    const message = getMessage();

    if (!player || !message) {
        return (
            <p aria-live="polite" className="font-display text-[3.5rem] leading-none font-bold text-balance text-host">
                {isCompleteBlocked
                    ? "There's more to find!"
                    : 'Shape, color and background: each all the same, or all different'}
            </p>
        );
    }
    return (
        <div aria-live="polite" className="flex items-center gap-6">
            <PlayerMask maskId={player.maskId} isDecorative className="size-32 shrink-0" />
            <div className="flex flex-1 flex-col gap-2">
                <p className="text-[2.75rem] leading-none font-bold">
                    {player.name}
                    {message.title}
                </p>
                {message.body && <p className="text-[2rem] leading-[1.1] font-semibold text-pretty">{message.body}</p>}
            </div>
            <span
                className={`font-display text-[6rem] leading-none font-bold ${message.points > 0 ? 'text-brass' : 'text-ember-lit'}`}
            >
                {formatChange(message.points)}
            </span>
        </div>
    );
};

export default EventBanner;
