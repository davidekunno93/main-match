import PlayerMask from '@/components/PlayerMask';
import type { Player } from '@/room/types';
import { getCountryName } from '../flagData';
import type { RoundResult } from '../logic';
import Flag from './Flag';

type FoundFlagsProps = {
    /** The right answers shown so far. */
    flags: string[];
    picks: RoundResult['picks'];
    players: Player[];
};

/** Names each right answer, and shows who found it. */
const FoundFlags = ({ flags, picks, players }: FoundFlagsProps) => (
    <ul className="flex h-[28.5rem] flex-col gap-2">
        {flags.map((code) => {
            const finders = players.filter((player) => picks[player.id]?.includes(code));
            return (
                <li key={code} className="flex h-21 items-center gap-4 bg-shade pr-3">
                    <span className="grid h-full w-28 shrink-0 place-items-center">
                        <Flag code={code} className="h-full outline-0" />
                    </span>
                    <span className="flex-1 text-[2rem] leading-none font-bold text-balance">
                        {getCountryName(code)}
                    </span>
                    {finders.length === 0 ? (
                        <span className="text-[1.75rem] font-semibold">Nobody</span>
                    ) : (
                        <span
                            role="img"
                            aria-label={`Found by ${finders.map((player) => player.name).join(', ')}`}
                            className="flex w-50 shrink-0 flex-wrap justify-end"
                        >
                            {finders.map((player) => (
                                <PlayerMask
                                    key={player.id}
                                    maskId={player.maskId}
                                    isDecorative
                                    className={finders.length > 4 ? 'size-10' : 'size-12'}
                                />
                            ))}
                        </span>
                    )}
                </li>
            );
        })}
    </ul>
);

export default FoundFlags;
