import PlayerMask from '@/components/PlayerMask';
import type { Player } from '@/room/types';

type FirstPlaceProps = {
    /** Everyone sharing first place. Empty until someone has scored. */
    leaders: Player[];
    points: number;
};

/** Who is winning the match so far. */
const FirstPlace = ({ leaders, points }: FirstPlaceProps) => {
    const [first, second] = leaders;
    if (!first) return null;

    const getText = () => {
        if (!second) return `${first.name} leads`;
        if (leaders.length === 2) return `${first.name} and ${second.name} lead`;
        return `${leaders.length} players lead`;
    };

    return (
        <p className="flex items-center gap-4 text-[2.25rem] leading-none font-bold">
            {leaders.length <= 2 &&
                leaders.map((player) => (
                    <PlayerMask key={player.id} maskId={player.maskId} className="size-20" isDecorative />
                ))}
            <span>
                {getText()} with {points} {points === 1 ? 'point' : 'points'}
            </span>
        </p>
    );
};

export default FirstPlace;
