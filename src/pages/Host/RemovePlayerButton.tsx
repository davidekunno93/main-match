import type { Player } from '@/room/types';

type RemovePlayerButtonProps = {
    player: Player;
    onRemove: (playerId: string) => void;
};

/** Covers a player's mask, but stays hidden until pointed at. Place it in a relative parent. */
const RemovePlayerButton = ({ player, onRemove }: RemovePlayerButtonProps) => (
    <button
        type="button"
        onClick={() => onRemove(player.id)}
        aria-label={`Remove ${player.name}`}
        className="absolute inset-x-0 top-0 grid h-50 place-items-center opacity-0 hover:opacity-100 focus-visible:opacity-100"
    >
        <span className="bg-ember px-4 py-3 text-[1.75rem] leading-none font-bold text-white">Remove</span>
    </button>
);

export default RemovePlayerButton;
