import { QRCodeSVG } from 'qrcode.react';
import { generatePath } from 'react-router-dom';
import Keyhole from '@/components/Keyhole';
import MainPlayerTag from '@/components/MainPlayerTag';
import PlayerMask from '@/components/PlayerMask';
import { PATHS } from '@/constants/routes';
import { MAX_ROOM_PLAYERS } from '@/room/masks';
import { transport } from '@/room/transport';
import type { Room } from '@/room/types';
import { cn } from '@/utils/cn';
import CloseRoomButton from './CloseRoomButton';
import RemovePlayerButton from './RemovePlayerButton';
import './lobby.css';

type LobbyProps = {
    room: Room;
    onRemovePlayer: (playerId: string) => void;
    onCloseRoom: () => void;
};

const Lobby = ({ room, onRemovePlayer, onCloseRoom }: LobbyProps) => {
    const { code, players, leaderId } = room;
    const playLink = `${window.location.origin}${generatePath(PATHS.PLAY, { roomCode: code })}`;
    const leader = players.find((player) => player.id === leaderId);
    const openSeats = MAX_ROOM_PLAYERS - players.length;

    return (
        <>
            <div className="flex flex-[700] items-start justify-center pt-16 surface-night">
                <div className="grid w-[108rem] grid-cols-[53.125rem_1fr] gap-16">
                    <div>
                        <h1 className="font-display text-[19.5rem] leading-[0.76] font-extrabold tracking-[-0.025em]">
                            Main
                            <br />
                            Match
                        </h1>
                        <p
                            aria-live="polite"
                            className="mt-14.5 font-display text-6xl leading-none font-bold text-host"
                        >
                            {players.length} of {MAX_ROOM_PLAYERS} seated.{' '}
                            {openSeats === 0 ? 'The door is shut.' : `Room for ${openSeats} more.`}
                        </p>
                    </div>

                    <div className="flex flex-col gap-9">
                        <div className="flex items-center gap-10">
                            {/* Also a link, so a player can be opened in a new tab while developing. */}
                            <a
                                href={playLink}
                                target="_blank"
                                rel="noreferrer"
                                className="shrink-0 rounded-xl bg-bone p-8.5 shadow-[0_0.5rem_0_var(--color-shade)]"
                            >
                                <QRCodeSVG
                                    value={playLink}
                                    title={`QR code to join room ${code}`}
                                    bgColor="transparent"
                                    fgColor="var(--color-ink)"
                                    className="size-68"
                                />
                            </a>
                            <div className="flex flex-col gap-5">
                                <strong className="text-6xl leading-[1.05] font-bold text-balance">
                                    Scan to take a seat
                                </strong>
                                <span className="text-[2.125rem] leading-[1.3]">
                                    {transport.isLocalOnly ? (
                                        'Phones need Firebase set up first. For now, click the code to join in a new tab.'
                                    ) : (
                                        <>
                                            Or go to <strong className="font-bold">{window.location.host}</strong> and
                                            enter this code
                                        </>
                                    )}
                                </span>
                            </div>
                        </div>
                        <div
                            role="img"
                            aria-label={`Room code ${[...code].join(' ')}`}
                            className="grid grid-cols-4 gap-3.5 text-center font-display text-[11.5rem] leading-none font-bold text-ink"
                        >
                            {[...code].map((letter, i) => (
                                <span key={i} className="h-53 bg-stone shadow-[0_0.5rem_0_var(--color-shade)]">
                                    {letter}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="group relative flex flex-[380] justify-center pt-5.5 surface-felt shadow-[inset_0_0.5rem_0_var(--color-felt-deep)]">
                <ul className="grid w-[110rem] grid-cols-8 content-start gap-2">
                    {players.map((player) => (
                        <li key={player.id} className="relative flex flex-col items-center gap-2">
                            {/* Two layers, so landing and fidgeting don't fight over the same transform. */}
                            <div
                                data-mask={player.maskId}
                                className={cn(player.isConnected ? 'mask-fidget' : 'opacity-45')}
                            >
                                <PlayerMask maskId={player.maskId} className="seat-land size-50" />
                            </div>
                            <span className="text-[2.5rem] leading-[1.1] font-bold">{player.name}</span>
                            {!player.isConnected && <span className="text-[1.75rem] leading-none">Away</span>}
                            {player.isConnected && player.id === leaderId && (
                                <MainPlayerTag className="px-3.5 pt-1.75 pb-2.25 text-[1.75rem]" />
                            )}
                            <RemovePlayerButton player={player} onRemove={onRemovePlayer} />
                        </li>
                    ))}
                    {Array.from({ length: openSeats }, (_, i) => (
                        <li key={`open-${i}`} className="flex flex-col items-center gap-2 text-felt-text">
                            <span className="grid size-50 place-items-center text-felt-hollow">
                                <Keyhole className="h-33" />
                            </span>
                            <span className="text-4xl leading-[1.2] font-semibold">Open</span>
                        </li>
                    ))}
                </ul>
                <div className="absolute bottom-5.5 flex w-[108rem] items-end justify-between text-[2rem] leading-[1.2] font-semibold">
                    <CloseRoomButton onClose={onCloseRoom} className="text-felt-text" />
                    <p>{leader ? `Everyone in? ${leader.name} picks the game` : 'First to sit down picks the game'}</p>
                </div>
            </div>
        </>
    );
};

export default Lobby;
