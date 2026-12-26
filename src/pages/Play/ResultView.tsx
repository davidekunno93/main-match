import Button from '@/components/Button';
import PlayerMask from '@/components/PlayerMask';
import TokenCount from '@/components/TokenCount';
import type { Player, PublicRoom } from '@/room/types';
import { getStandings } from '@/utils/scores';

type ResultViewProps = {
    room: PublicRoom;
    me: Player;
    leader: Player | undefined;
    onPlayAgain: () => void;
    onChooseAnother: () => void;
};

const ResultView = ({ room, me, leader, onPlayAgain, onChooseAnother }: ResultViewProps) => {
    const standings = getStandings(room.players, room.scores ?? {}, room.tiebreaks);
    const mine = standings.find(({ player }) => player.id === me.id);
    const isTiedForFirst = standings.filter(({ rank }) => rank === 1).length > 1;
    if (!mine) return null;

    const getVerdict = () => {
        if (mine.rank > 1) return `You came #${mine.rank}`;
        return isTiedForFirst ? 'You tied for first' : 'You win';
    };

    return (
        <div className="flex flex-1 flex-col">
            <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
                <PlayerMask maskId={me.maskId} className="size-60" />
                <h1 className="font-display text-6xl leading-[0.95] font-bold text-balance">{getVerdict()}</h1>
                <p className="text-[1.375rem]">
                    You scored <strong className="font-bold text-brass">{mine.score}</strong>
                </p>
                {room.tokens && <TokenCount count={room.tokens[me.id] ?? 0} maxShown={6} className="text-[2.75rem]" />}
                {leader && leader.id !== me.id && (
                    <p className="text-[1.375rem] text-host">{leader.name} picks what's next.</p>
                )}
            </div>
            {leader?.id === me.id && (
                <div className="flex flex-col gap-4.5">
                    <Button onClick={onPlayAgain}>Play again</Button>
                    <Button variant="secondary" onClick={onChooseAnother}>
                        Choose another game
                    </Button>
                </div>
            )}
        </div>
    );
};

export default ResultView;
