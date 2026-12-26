import type { CSSProperties, ReactNode } from 'react';
import PlayerMask from '@/components/PlayerMask';
import TokenCount from '@/components/TokenCount';
import VictoryToken from '@/components/VictoryToken';
import type { Player } from '@/room/types';
import { cn } from '@/utils/cn';
import type { StoryViewProps } from '../types';
import ShapeTile from './components/ShapeTile';
import { EXAMPLE_BOARD } from './example';
import type { SceneId } from './story';
import { formatTriplet, PROPERTIES, VALUE_NAMES, type Triplet } from './tiles';
import './story.css';

type MaskId = Player['maskId'];

/** Read by story.css. */
const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties;

const Appear = ({ after, className, children }: { after: number; className?: string; children: ReactNode }) => (
    <span className={cn('same-or-different-story-appear block', className)} style={delay(after)}>
        {children}
    </span>
);

const Pop = ({ after, className, children }: { after: number; className?: string; children: ReactNode }) => (
    <span className={cn('same-or-different-story-pop block', className)} style={delay(after)}>
        {children}
    </span>
);

type Outline = { positions: Triplet; after: number; ring?: 'brass' | 'ember' };

const Board = ({ outlines = [], isDealt = false }: { outlines?: Outline[]; isDealt?: boolean }) => (
    <ol className="grid size-112 shrink-0 grid-cols-3 grid-rows-3 gap-4">
        {EXAMPLE_BOARD.map((tile, i) => (
            <li
                key={i}
                className={cn('relative', isDealt && 'same-or-different-story-pop')}
                style={delay(500 + i * 120)}
            >
                {outlines
                    .filter(({ positions }) => positions.includes(i + 1))
                    .map(({ after, ring = 'brass' }, j) => (
                        <Appear
                            key={j}
                            after={after}
                            className={cn('absolute -inset-2', ring === 'brass' ? 'bg-brass' : 'bg-ember')}
                        >
                            {null}
                        </Appear>
                    ))}
                <ShapeTile tile={tile} position={i + 1} className="relative size-full" />
            </li>
        ))}
    </ol>
);

const VERDICTS = { same: 'all the same', different: 'all different', mixed: 'two and one' } as const;

/** Three tiles side by side, checked one property at a time. */
const Check = ({ positions }: { positions: Triplet }) => {
    const tiles = positions.map((position) => EXAMPLE_BOARD[position - 1]!);
    const checks = PROPERTIES.map((property) => {
        const { size } = new Set(tiles.map((tile) => tile[property]));
        return { property, verdict: size === 1 ? 'same' : size === 3 ? 'different' : 'mixed' } as const;
    });
    const isTriplet = checks.every(({ verdict }) => verdict !== 'mixed');

    return (
        <div className="flex items-center gap-24">
            <div className="flex gap-10">
                {tiles.map((tile, i) => (
                    <span key={i} className="relative block size-72">
                        <Appear after={5200} className={cn('absolute -inset-4', isTriplet ? 'bg-brass' : 'bg-ember')}>
                            {null}
                        </Appear>
                        <ShapeTile tile={tile} position={positions[i]} className="relative size-full" />
                    </span>
                ))}
            </div>
            <dl className="flex w-88 flex-col gap-8">
                {checks.map(({ property, verdict }, i) => (
                    <div key={property} className="same-or-different-story-appear" style={delay(1500 + i * 1100)}>
                        <dt className="font-display text-[4rem] leading-none font-bold capitalize">{property}</dt>
                        <dd
                            className={cn(
                                'mt-2 text-[2.75rem] leading-none font-bold',
                                verdict === 'mixed' ? 'text-ember-lit' : 'text-brass',
                            )}
                        >
                            {VERDICTS[verdict]}
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );
};

type CallProps = {
    maskId: MaskId;
    text: string;
    change?: '+1' | '−1' | '+3';
    after: number;
};

/** A player answering, beside the board. */
const Call = ({ maskId, text, change, after }: CallProps) => (
    <Appear after={after}>
        <span className="flex items-center gap-8 text-[3.25rem] leading-none font-bold">
            <PlayerMask maskId={maskId} isDecorative className="size-36" />
            <span className="w-64">{text}</span>
            {change && (
                <Pop
                    after={after + 900}
                    className={cn('font-display text-[8rem]', change === '−1' ? 'text-ember-lit' : 'text-brass')}
                >
                    {change}
                </Pop>
            )}
        </span>
    </Appear>
);

const BesideBoard = ({ outlines, children }: { outlines?: Outline[]; children: ReactNode }) => (
    <div className="flex items-center gap-28">
        <Board outlines={outlines} />
        <div className="flex w-[44rem] flex-col gap-6">{children}</div>
    </div>
);

const RESULTS: { maskId: MaskId; found: Triplet[] }[] = [
    {
        maskId: 'owl',
        found: [
            [4, 5, 6],
            [1, 2, 4],
        ],
    },
    { maskId: 'cat', found: [[4, 7, 8]] },
    { maskId: 'fox', found: [[3, 5, 8]] },
];

const FINAL_SCORES: { maskId: MaskId; points: number; tokens: number }[] = [
    { maskId: 'owl', points: 14, tokens: 5 },
    { maskId: 'cat', points: 16, tokens: 1 },
    { maskId: 'fox', points: 9, tokens: 2 },
];

const SHOWN_TILE = EXAMPLE_BOARD[4]!;

const SCENES: Record<SceneId, () => ReactNode> = {
    board: () => <Board isDealt />,
    tile: () => (
        <div className="flex items-center gap-24">
            <ShapeTile tile={SHOWN_TILE} position={5} className="size-104" />
            <dl className="flex flex-col gap-9">
                {PROPERTIES.map((property, i) => (
                    <div
                        key={property}
                        className="same-or-different-story-appear flex items-baseline gap-8 leading-none"
                        style={delay(1200 + i * 1200)}
                    >
                        <dt className="w-96 font-display text-[4.5rem] font-bold capitalize">{property}</dt>
                        <dd className="text-[3.5rem] font-bold text-brass">
                            {VALUE_NAMES[property][SHOWN_TILE[property]]}
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    ),
    rule: () => <Check positions={[4, 5, 6]} />,
    different: () => <Check positions={[1, 2, 4]} />,
    wrong: () => <Check positions={[7, 8, 9]} />,
    find: () => (
        <BesideBoard outlines={[{ positions: [4, 5, 6], after: 2500 }]}>
            <Call maskId="owl" text={formatTriplet([4, 5, 6])} change="+1" after={2500} />
        </BesideBoard>
    ),
    mistake: () => (
        <BesideBoard outlines={[{ positions: [7, 8, 9], after: 1500, ring: 'ember' }]}>
            <Call maskId="cat" text={formatTriplet([7, 8, 9])} change="−1" after={1500} />
            <Appear after={3400} className="text-[2.75rem] font-bold">
                Locked for 3 seconds
            </Appear>
        </BesideBoard>
    ),
    reuse: () => (
        <BesideBoard
            outlines={[
                { positions: [4, 5, 6], after: 0 },
                { positions: [4, 7, 8], after: 1800 },
            ]}
        >
            <Call maskId="owl" text={formatTriplet([4, 5, 6])} after={0} />
            <Call maskId="cat" text={formatTriplet([4, 7, 8])} after={1800} />
        </BesideBoard>
    ),
    complete: () => (
        <BesideBoard>
            <Call maskId="owl" text="Complete!" change="+3" after={2500} />
        </BesideBoard>
    ),
    early: () => (
        <BesideBoard outlines={[{ positions: [3, 5, 8], after: 6500 }]}>
            <Call maskId="hare" text="Complete!" change="−1" after={1500} />
            <Call maskId="fox" text={formatTriplet([3, 5, 8])} change="+1" after={6500} />
        </BesideBoard>
    ),
    token: () => (
        <ul className="flex flex-col gap-6">
            {RESULTS.map(({ maskId, found }, row) => (
                <li key={maskId} className="flex h-34 items-center gap-8 text-[3rem] leading-none font-bold">
                    <PlayerMask maskId={maskId} isDecorative className="size-32" />
                    {found.map((positions, i) => (
                        <Appear
                            key={i}
                            after={800 + row * 300 + i * 300}
                            className="bg-felt-deep px-7 py-6 whitespace-nowrap"
                        >
                            {formatTriplet(positions)}
                        </Appear>
                    ))}
                    {maskId === 'owl' && (
                        <>
                            <Pop after={3400}>
                                <VictoryToken maskId="owl" className="w-32" />
                            </Pop>
                            <Appear after={6000} className="bg-brass px-7 pt-5 pb-6 text-ink">
                                Complete!
                            </Appear>
                            <Pop after={7000}>
                                <VictoryToken maskId="owl" className="w-32" />
                            </Pop>
                        </>
                    )}
                </li>
            ))}
        </ul>
    ),
    finish: () => (
        <ul className="flex flex-col gap-6">
            {FINAL_SCORES.map(({ maskId, points, tokens }, i) => (
                <li key={maskId} className="relative">
                    {i === 0 && (
                        <Appear after={5600} className="absolute -inset-3 bg-brass">
                            {null}
                        </Appear>
                    )}
                    <div className="relative flex h-36 w-[72rem] items-center gap-8 bg-felt-deep px-8 font-display text-[6rem] leading-none font-bold">
                        <PlayerMask maskId={maskId} isDecorative className="size-28" />
                        <span className="w-32 -translate-y-2 text-right">{points}</span>
                        <Appear after={1800} className="flex-1">
                            <TokenCount count={tokens} maxShown={5} className="text-[5.5rem]" />
                        </Appear>
                        <Pop after={3800} className="text-brass">
                            <span className="block -translate-y-2">{points + tokens}</span>
                        </Pop>
                    </div>
                </li>
            ))}
        </ul>
    ),
};

/** Four animals play the example round. Every scene is a still picture of its ending, which story.css animates towards. */
const SameOrDifferentStory = ({ sceneId }: StoryViewProps) => SCENES[sceneId as SceneId]();

export default SameOrDifferentStory;
