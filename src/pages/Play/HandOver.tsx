import { useState } from 'react';
import Button from '@/components/Button';
import PlayerMask from '@/components/PlayerMask';
import type { Player } from '@/room/types';
import { cn } from '@/utils/cn';

type HandOverProps = {
    /** Everyone who could take over. */
    players: Player[];
    onHandOver: (playerId: string) => void;
    onCancel: () => void;
};

const HandOver = ({ players, onHandOver, onCancel }: HandOverProps) => {
    const [pickedId, setPickedId] = useState<string>();
    // Looked up each time, because the player may have left since.
    const picked = players.find((player) => player.id === pickedId);

    return (
        <div className="flex flex-1 flex-col gap-4.5">
            <h1 className="font-display text-5xl leading-none font-bold">Who takes over?</h1>
            <p className="text-xl leading-snug">They choose the games from now on. You keep your seat.</p>
            <div className="mt-2 grid grid-cols-2 gap-3.5">
                {players.map((player) => (
                    <button
                        key={player.id}
                        type="button"
                        aria-pressed={player === picked}
                        onClick={() => setPickedId(player.id)}
                        className={cn(
                            'flex h-41 flex-col items-center justify-center gap-3 bg-slab text-2xl leading-none font-bold',
                            player === picked && 'bg-felt shadow-[0_0_0_4px_var(--color-brass)]',
                        )}
                    >
                        <PlayerMask isDecorative maskId={player.maskId} className="size-25" />
                        {player.name}
                    </button>
                ))}
            </div>
            <div className="mt-auto flex flex-col gap-4.5">
                <Button disabled={!picked} onClick={() => picked && onHandOver(picked.id)}>
                    {picked ? `Make ${picked.name} main player` : 'Pick a player first'}
                </Button>
                <Button variant="secondary" onClick={onCancel}>
                    Stay main player
                </Button>
            </div>
        </div>
    );
};

export default HandOver;
