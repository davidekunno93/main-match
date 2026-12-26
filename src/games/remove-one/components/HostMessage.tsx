import VictoryToken from '@/components/VictoryToken';
import type { Player } from '@/room/types';
import { isWaitingFor, ROUNDS_PER_HAND, TOKEN_POINTS, type RemoveOnePublic } from '../logic';

type HostMessageProps = {
    view: RemoveOnePublic;
    players: Player[];
    isResultShown: boolean;
};

/** The game speaking to the players, along the bottom of the TV. */
const HostMessage = ({ view, players, isResultShown }: HostMessageProps) => {
    const winner = players.find((player) => player.id === view.winnerId);
    const winningCard = winner && view.seats[winner.id]?.played;
    const waitingFor = players.filter((player) => isWaitingFor(view, player.id));
    const isOnlyWaitingForAway = waitingFor.length > 0 && waitingFor.every((player) => !player.isConnected);
    const isNewHand = view.round > 1 && view.round % ROUNDS_PER_HAND === 1;

    const getMessage = () => {
        switch (view.stage) {
            case 'showing':
                return {
                    title: isNewHand ? 'A new hand for everyone' : 'Show two numbers',
                    body: isNewHand
                        ? 'All eight numbers are back. Pick two in secret.'
                        : 'Pick them in secret on your phone.',
                };
            case 'covered':
                return { title: 'Everyone is locked in', body: 'Turning the cards over…' };
            case 'pairs':
                return { title: 'Look around the table', body: 'Everyone is about to remove one and play the other.' };
            case 'playing':
                return { title: 'Now remove one', body: 'Play the other. The lowest number nobody else plays wins.' };
            case 'reveal':
                if (!isResultShown) return { title: 'What did you play?', body: '' };
                if (!winner) return { title: 'Nobody takes the round', body: 'Every number was cancelled out.' };
                return {
                    title: `${winner.name} takes the round`,
                    body: `Played the ${winningCard}, and nobody else did.`,
                };
        }
    };
    const { title, body } = getMessage();

    return (
        <div aria-live="polite" className="flex w-[108rem] items-center gap-14">
            {isResultShown && winner && <VictoryToken maskId={winner.maskId} className="w-60 shrink-0" />}
            <div className="flex flex-col gap-4">
                <p className="font-display text-[6.5rem] leading-[0.95] font-bold text-host">{title}</p>
                <p className="min-h-[1.15em] text-[2.75rem] leading-[1.15] font-bold">
                    {isOnlyWaitingForAway
                        ? `Giving ${waitingFor.map((player) => player.name).join(' and ')} a moment to come back.`
                        : body}
                </p>
                {isResultShown && winner && (
                    <p className="text-[2.125rem] leading-[1.3]">
                        {winningCard} {winningCard === 1 ? 'point' : 'points'} plus {TOKEN_POINTS} for the token
                    </p>
                )}
            </div>
        </div>
    );
};

export default HostMessage;
