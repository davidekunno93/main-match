import Button from '@/components/Button';
import PlayingCard from '@/components/PlayingCard';
import VictoryToken from '@/components/VictoryToken';
import type { Player } from '@/room/types';
import { getCancelledCards, TOKEN_POINTS, type RemoveOnePublic } from '../logic';

type RoundVerdictProps = {
    state: RemoveOnePublic;
    players: Player[];
    me: Player;
    isFinalRound: boolean;
    onReady: () => void;
};

/** Appears a moment late, so it doesn't beat the cards turning over on the TV. */
const RoundVerdict = ({ state, players, me, isFinalRound, onReady }: RoundVerdictProps) => {
    const played = state.seats[me.id]?.played ?? null;
    const winner = players.find((player) => player.id === state.winnerId);
    const winningCard = winner && state.seats[winner.id]?.played;
    const isWinner = winner?.id === me.id;
    const isCancelled = played !== null && getCancelledCards(state.seats).includes(played);

    const isReady = state.seats[me.id]?.isReady ?? false;

    const getVerdict = () => {
        if (isWinner) return 'You take the round';
        return isCancelled ? 'Cancelled out' : 'Not this round';
    };
    const getDetail = () => {
        if (isWinner)
            return `${winningCard} ${winningCard === 1 ? 'point' : 'points'} plus ${TOKEN_POINTS} for the token`;
        if (!winner) return 'Every number was cancelled, so nobody scores.';
        return `${winner.name} played the ${winningCard}, and nobody else did.`;
    };

    return (
        <div className="remove-one-verdict flex flex-1 flex-col gap-5">
            <div aria-live="polite" className="my-auto flex flex-col items-center gap-5 text-center">
                {isWinner ? (
                    <VictoryToken maskId={me.maskId} className="w-44" />
                ) : (
                    played !== null && (
                        <PlayingCard value={played} isStruckOut={isCancelled} className="text-[6.5rem]" />
                    )
                )}
                <h1 className="font-display text-5xl leading-none font-bold text-balance">{getVerdict()}</h1>
                <p className="text-[1.375rem] leading-snug">{getDetail()}</p>
            </div>
            <Button disabled={isReady} onClick={onReady}>
                {isReady ? 'Waiting for the others' : isFinalRound ? 'See the results' : 'Ready for the next round'}
            </Button>
        </div>
    );
};

export default RoundVerdict;
