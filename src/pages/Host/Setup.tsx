import { Suspense } from 'react';
import PlayerMask from '@/components/PlayerMask';
import { formatSetting } from '@/games/settings';
import type { RegisteredGame } from '@/games/types';
import { getUnavailableReason } from '@/room/joinRules';
import type { Room } from '@/room/types';
import HostHeader from './HostHeader';
import LeaderStatus from './LeaderStatus';
import RemovePlayerButton from './RemovePlayerButton';

type SetupProps = {
    room: Room;
    game: RegisteredGame;
    onRemovePlayer: (playerId: string) => void;
};

/** Teaches the game while the leader sets it up from their phone. */
const Setup = ({ room, game, onRemovePlayer }: SetupProps) => {
    const settings = Object.entries(game.settings);
    const unavailableReason = getUnavailableReason(room.players, game.id);

    return (
        <>
            <HostHeader title={game.name} roomCode={room.code} />

            <div className="flex flex-[540] items-center justify-center surface-felt shadow-[inset_0_0.5rem_0_var(--color-felt-deep)]">
                <div className="grid w-[108rem] grid-cols-[46rem_1fr] items-center gap-16">
                    <div
                        aria-hidden
                        className="h-105 overflow-hidden rounded-2xl bg-bone p-3 text-ink shadow-[0_0.5rem_0_var(--color-felt-deep)]"
                    >
                        <div className="h-full overflow-hidden rounded-md border-2 border-ink">
                            <Suspense>
                                <game.RulesView />
                            </Suspense>
                        </div>
                    </div>
                    <div className="flex flex-col gap-10">
                        <p className="text-[3.25rem] leading-[1.1] font-bold text-pretty">{game.howToPlay}</p>
                        {settings.length > 0 && (
                            <dl className="text-[2.125rem]">
                                {settings.map(([key, field]) => (
                                    <div
                                        key={key}
                                        className="flex justify-between gap-8 border-t-2 border-felt-lit py-3.5"
                                    >
                                        <dt>{field.label}</dt>
                                        <dd className="font-bold whitespace-nowrap">
                                            {formatSetting(field, room.settings[key] ?? field.default)}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex flex-[324] items-center justify-center surface-night">
                <div className="grid w-[108rem] grid-cols-[1fr_26.875rem] items-center gap-24">
                    <div className="flex flex-col gap-4">
                        <ul className="flex gap-4">
                            {room.players.map((player) => (
                                <li key={player.id} className="relative flex w-30 flex-col items-center gap-1">
                                    <PlayerMask
                                        maskId={player.maskId}
                                        className={player.isConnected ? 'size-28' : 'size-28 opacity-45'}
                                    />
                                    <span className="text-[1.75rem] leading-tight font-semibold">{player.name}</span>
                                    <RemovePlayerButton player={player} onRemove={onRemovePlayer} />
                                </li>
                            ))}
                        </ul>
                        {unavailableReason && (
                            <p role="status" className="font-display text-5xl leading-none font-bold text-host">
                                {unavailableReason}
                            </p>
                        )}
                    </div>
                    <LeaderStatus room={room} doing="is setting up" />
                </div>
            </div>
        </>
    );
};

export default Setup;
