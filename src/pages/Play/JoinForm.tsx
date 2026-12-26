import { useEffect, useState } from 'react';
import Button from '@/components/Button';
import PlayerMask from '@/components/PlayerMask';
import { getJoinError, MAX_NAME_LENGTH } from '@/room/joinRules';
import { getMask, MASKS, type MaskId } from '@/room/masks';
import type { PublicRoom } from '@/room/types';
import { cn } from '@/utils/cn';

const HOST_REPLY_TIMEOUT_MS = 4000;

type JoinFormProps = {
    room: PublicRoom;
    onJoin: (name: string, maskId: MaskId) => void;
};

/** Unmounts once the host lets the player in, so it only has to handle waiting and failing. */
const JoinForm = ({ room, onJoin }: JoinFormProps) => {
    const [name, setName] = useState('');
    const [maskId, setMaskId] = useState<MaskId | null>(null);
    const [isWaiting, setIsWaiting] = useState(false);
    const [hasTimedOut, setHasTimedOut] = useState(false);

    // Checked live, so losing a name or mask to someone quicker shows up straight away.
    const joinError = getJoinError(room, name, maskId);
    const isJoining = isWaiting && !joinError;

    useEffect(() => {
        if (!isWaiting) return;
        const timer = setTimeout(() => {
            setIsWaiting(false);
            setHasTimedOut(true);
        }, HOST_REPLY_TIMEOUT_MS);
        return () => clearTimeout(timer);
    }, [isWaiting]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (joinError || !maskId) return;
        setHasTimedOut(false);
        setIsWaiting(true);
        onJoin(name, maskId);
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5.5">
            <h1 className="font-display text-5xl leading-none font-bold">Take a seat</h1>
            <label className="flex flex-col gap-2 text-lg font-semibold">
                Your name
                <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={MAX_NAME_LENGTH}
                    autoComplete="off"
                    className="h-15 w-full bg-bone px-4 text-2xl font-semibold text-ink"
                />
            </label>
            <fieldset>
                <legend className="mb-2 text-lg font-semibold">Your mask</legend>
                <div className="grid grid-cols-4 gap-2">
                    {MASKS.map((mask) => {
                        const isTaken = room.players.some((player) => player.maskId === mask.id);
                        const isPicked = mask.id === maskId;
                        return (
                            <button
                                key={mask.id}
                                type="button"
                                aria-pressed={isPicked}
                                aria-label={isTaken ? `${mask.name}, taken` : mask.name}
                                disabled={isTaken}
                                onClick={() => setMaskId(mask.id)}
                                className={cn(
                                    'relative grid h-21 place-items-center bg-slab',
                                    isPicked && 'bg-felt shadow-[0_0_0_4px_var(--color-brass)]',
                                    isTaken && 'bg-transparent',
                                )}
                            >
                                <PlayerMask
                                    isDecorative
                                    maskId={mask.id}
                                    className={cn('size-18', isTaken && 'opacity-25 grayscale')}
                                />
                                {isTaken && <span className="absolute text-lg font-bold">Taken</span>}
                            </button>
                        );
                    })}
                </div>
                <div className="mt-2 flex h-21 w-full items-center justify-center">
                    <p className="text-4xl font-bold">{maskId && getMask(maskId).name}</p>
                </div>
            </fieldset>
            <div className="mt-auto flex flex-col gap-3">
                {hasTimedOut && (
                    <p role="alert" className="text-xl leading-snug text-ember-lit">
                        The TV didn't answer. Check it's still open, then try again.
                    </p>
                )}
                <Button type="submit" disabled={joinError !== null || isJoining}>
                    {isJoining ? 'Sitting down…' : (joinError ?? 'Sit down')}
                </Button>
            </div>
        </form>
    );
};

export default JoinForm;
