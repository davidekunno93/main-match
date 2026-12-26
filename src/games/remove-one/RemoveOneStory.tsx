import type { CSSProperties, ReactNode } from 'react';
import token from '@/assets/tokens/small.svg';
import PlayerMask from '@/components/PlayerMask';
import PlayingCard from '@/components/PlayingCard';
import VictoryToken from '@/components/VictoryToken';
import type { Player } from '@/room/types';
import { cn } from '@/utils/cn';
import type { StoryViewProps } from '../types';
import LockIcon from './components/LockIcon';
import { CARDS } from './logic';
import type { SceneId } from './story';
import './story.css';

type Character = { maskId: Player['maskId']; played: number; removed: number; finalPoints: number };

const OWL: Character = { maskId: 'owl', played: 2, removed: 5, finalPoints: 17 };
const CAT: Character = { maskId: 'cat', played: 2, removed: 6, finalPoints: 9 };
const FOX: Character = { maskId: 'fox', played: 3, removed: 7, finalPoints: 13 };
const HARE: Character = { maskId: 'hare', played: 4, removed: 8, finalPoints: 6 };
const TABLE = [OWL, CAT, FOX, HARE];

/** Read by story.css. */
const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties;

const Ring = ({ className }: { className?: string }) => (
    <span className={cn('absolute -inset-[0.055em] rounded-[0.11em] bg-brass', className)} />
);

type TurningCardProps = { value: number; turn: 'up' | 'down'; delayMs: number };

const TurningCard = ({ value, turn, delayMs }: TurningCardProps) => (
    <span className="relative block" style={delay(delayMs)}>
        <span className={turn === 'up' ? 'remove-one-story-turn-in' : 'remove-one-story-turn-out'}>
            <PlayingCard value={value} />
        </span>
        <span
            className={cn('absolute inset-0', turn === 'up' ? 'remove-one-story-turn-out' : 'remove-one-story-turn-in')}
        >
            <PlayingCard value={null} isFaceDown />
        </span>
    </span>
);

/** Everyone in their usual place, so each scene picks up where the last one ended. */
const Table = ({ children }: { children: (character: Character, seat: number) => ReactNode }) => (
    <ul className="grid w-[108rem] grid-cols-4">
        {TABLE.map((character, seat) => (
            <li key={character.maskId} className="flex flex-col items-center gap-6">
                <PlayerMask maskId={character.maskId} className="size-36" isDecorative />
                {children(character, seat)}
            </li>
        ))}
    </ul>
);

const Pair = ({ children }: { children: ReactNode }) => <div className="flex gap-4 text-[8.5rem]">{children}</div>;

type HandProps = { character: Character; children: (card: number) => ReactNode };

const Hand = ({ character, children }: HandProps) => (
    <div className="flex items-center gap-14">
        <PlayerMask maskId={character.maskId} className="size-52" isDecorative />
        <ul className="flex gap-4 text-[9rem]">
            {CARDS.map((card) => (
                <li key={card} className="relative">
                    {children(card)}
                </li>
            ))}
        </ul>
    </div>
);

const EmptySlot = () => <span className="block h-[1.413em] w-[1em] rounded-[0.065em] bg-felt-hollow" />;

const SCENES: Record<SceneId, () => ReactNode> = {
    deal: () => (
        <Table>
            {(_, seat) => (
                <div className="grid grid-cols-4 gap-2 text-[4.75rem]">
                    {CARDS.map((card, i) => (
                        <span key={card} className="remove-one-story-deal" style={delay(500 + i * 260 + seat * 65)}>
                            <PlayingCard value={card} />
                        </span>
                    ))}
                </div>
            )}
        </Table>
    ),
    pick: () => (
        <Hand character={OWL}>
            {(card) => {
                if (card !== OWL.played && card !== OWL.removed) return <PlayingCard value={card} />;
                return (
                    <span
                        className="remove-one-story-raise relative block"
                        style={delay(card === OWL.played ? 1500 : 2600)}
                    >
                        <Ring className="remove-one-story-appear" />
                        <PlayingCard value={card} className="relative" />
                    </span>
                );
            }}
        </Hand>
    ),
    show: () => (
        <Table>
            {({ played, removed }) => (
                <Pair>
                    <TurningCard value={played} turn="up" delayMs={1500} />
                    <TurningCard value={removed} turn="up" delayMs={1650} />
                </Pair>
            )}
        </Table>
    ),
    choose: () => (
        <Table>
            {({ played, removed, maskId }) =>
                maskId === OWL.maskId ? (
                    <Pair>
                        <span className="remove-one-story-consider-played relative block">
                            <Ring className="remove-one-story-consider-played-ring" />
                            <PlayingCard value={played} className="relative" />
                        </span>
                        <span className="remove-one-story-consider-removed relative block">
                            <Ring className="remove-one-story-consider-removed-ring" />
                            <PlayingCard value={removed} className="relative" />
                        </span>
                    </Pair>
                ) : (
                    <div className="remove-one-story-dim" style={delay(3200)}>
                        <Pair>
                            <PlayingCard value={played} />
                            <PlayingCard value={removed} />
                        </Pair>
                    </div>
                )
            }
        </Table>
    ),
    reveal: () => (
        <Table>
            {({ played, removed }) => (
                <Pair>
                    <PlayingCard value={played} />
                    <TurningCard value={removed} turn="down" delayMs={1200} />
                </Pair>
            )}
        </Table>
    ),
    cancel: () => (
        <Table>
            {({ played, removed }, seat) => (
                <Pair>
                    <span className="relative block">
                        <PlayingCard value={played} />
                        {played === OWL.played && (
                            <span className="remove-one-story-strike absolute inset-0" style={delay(1800 + seat * 500)}>
                                <PlayingCard value={played} isStruckOut />
                            </span>
                        )}
                    </span>
                    <PlayingCard value={removed} isFaceDown />
                </Pair>
            )}
        </Table>
    ),
    winner: () => (
        <Table>
            {({ played, removed, maskId }) => (
                <Pair>
                    {maskId === FOX.maskId ? (
                        <span className="remove-one-story-raise relative block" style={delay(2200)}>
                            <Ring className="remove-one-story-appear" />
                            <PlayingCard value={played} className="relative" />
                        </span>
                    ) : (
                        <PlayingCard value={played} isStruckOut={played === OWL.played} />
                    )}
                    <PlayingCard value={removed} isFaceDown />
                </Pair>
            )}
        </Table>
    ),
    score: () => (
        <div className="flex items-center gap-14 font-display text-[8rem] leading-none font-bold">
            <PlayerMask maskId={FOX.maskId} className="size-64" isDecorative />
            <PlayingCard value={FOX.played} isChosen className="text-[13rem]" />
            <span className="remove-one-story-appear" style={delay(1500)}>
                +
            </span>
            <span className="remove-one-story-pop" style={delay(1700)}>
                <VictoryToken maskId={FOX.maskId} className="w-72" />
            </span>
            <span className="remove-one-story-appear" style={delay(3600)}>
                =
            </span>
            <span className="remove-one-story-pop text-[17rem] text-brass" style={delay(3800)}>
                <span className="block -translate-y-[0.09em]">{FOX.played + 1}</span>
            </span>
        </div>
    ),
    discard: () => (
        <Hand character={FOX}>
            {(card) =>
                card === FOX.played ? (
                    <>
                        <EmptySlot />
                        <span className="remove-one-story-discard absolute inset-0" style={delay(1800)}>
                            <PlayingCard value={card} isChosen />
                        </span>
                    </>
                ) : (
                    <PlayingCard value={card} />
                )
            }
        </Hand>
    ),
    lock: () => (
        <Hand character={FOX}>
            {(card) => {
                if (card === FOX.played) return <EmptySlot />;
                if (card !== FOX.removed) return <PlayingCard value={card} />;
                return (
                    <>
                        <PlayingCard value={card} />
                        <span className="remove-one-story-appear absolute inset-0" style={delay(1500)}>
                            <PlayingCard value={card} isWorn />
                        </span>
                        <span
                            className="remove-one-story-pop absolute -top-10 -right-6 z-10 grid size-20 place-items-center rounded-full bg-brass text-ink"
                            style={delay(1700)}
                        >
                            <LockIcon className="size-12" />
                        </span>
                    </>
                );
            }}
        </Hand>
    ),
    finish: () => (
        <ul className="flex h-full items-end gap-8 overflow-hidden">
            {TABLE.map(({ maskId, finalPoints }, seat) => {
                const isWinner = maskId === OWL.maskId;
                return (
                    <li
                        key={maskId}
                        className="remove-one-story-climb flex w-72 flex-col items-center gap-4"
                        style={delay(700 + (TABLE.length - seat) * 250)}
                    >
                        <PlayerMask maskId={maskId} className="size-36" isDecorative />
                        <span
                            className={cn(
                                'flex w-full items-start justify-center gap-4 pt-3 font-display text-[6rem] leading-none font-bold',
                                isWinner ? 'bg-brass text-ink' : 'bg-felt-deep text-brass',
                            )}
                            style={{ height: `${6 + finalPoints * 0.75}rem` }}
                        >
                            {finalPoints}
                            {isWinner && <img src={token} alt="" className="mt-5 size-20" />}
                        </span>
                    </li>
                );
            })}
        </ul>
    ),
};

/** Four animals play one round. Every scene is a still picture of its ending, which story.css animates towards. */
const RemoveOneStory = ({ sceneId }: StoryViewProps) => SCENES[sceneId as SceneId]();

export default RemoveOneStory;
