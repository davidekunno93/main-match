import type { CSSProperties, ReactNode } from 'react';
import PlayerMask from '@/components/PlayerMask';
import TokenCount from '@/components/TokenCount';
import VictoryToken from '@/components/VictoryToken';
import type { Player } from '@/room/types';
import { cn } from '@/utils/cn';
import type { StoryViewProps } from '../types';
import Flag from './components/Flag';
import { EXAMPLE_GRID, EXAMPLE_SEQUENCE, EXAMPLE_TARGETS } from './example';
import type { SceneId } from './story';
import './story.css';

type MaskId = Player['maskId'];

/** Read by story.css. */
const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties;

type AfterProps = { after: number; className?: string; children?: ReactNode };

const Appear = ({ after, className, children }: AfterProps) => (
    <span className={cn('flags-around-the-world-story-appear block', className)} style={delay(after)}>
        {children}
    </span>
);

const Pop = ({ after, className, children }: AfterProps) => (
    <span className={cn('flags-around-the-world-story-pop block', className)} style={delay(after)}>
        {children}
    </span>
);

/** When set, a ring appears after this long. */
type RingedFlagProps = { code: string; className: string; ringAfter?: number; ring?: 'brass' | 'ember' };

const RingedFlag = ({ code, className, ringAfter, ring = 'brass' }: RingedFlagProps) => (
    <span className="relative block">
        {ringAfter !== undefined && (
            <Appear
                after={ringAfter}
                className={cn('absolute -inset-2.5', ring === 'brass' ? 'bg-brass' : 'bg-ember')}
            />
        )}
        <span className="relative block">
            <Flag code={code} className={className} />
        </span>
    </span>
);

/** The ten flags in a row of numbered places, so their order can be seen. */
const Sequence = ({ stepMs, startMs }: { stepMs: number; startMs: number }) => (
    <ol className="grid grid-cols-5 gap-x-8 gap-y-7">
        {EXAMPLE_SEQUENCE.map((code, i) => (
            <li key={code}>
                <Appear after={startMs + i * stepMs}>
                    <RingedFlag code={code} className="max-h-46 w-60" />
                </Appear>
            </li>
        ))}
    </ol>
);

const Grid = ({ ringAfter }: { ringAfter?: number }) => (
    <ol className="grid grid-cols-5 gap-3">
        {EXAMPLE_GRID.map((code) => (
            <li key={code}>
                <RingedFlag
                    code={code}
                    className="w-24"
                    ringAfter={EXAMPLE_TARGETS.includes(code) ? ringAfter : undefined}
                />
            </li>
        ))}
    </ol>
);

const PICKS: { maskId: MaskId; picks: string[]; score: number }[] = [
    { maskId: 'owl', picks: EXAMPLE_TARGETS, score: 5 },
    { maskId: 'cat', picks: ['ie', 'br', 'no', 'ke', 'ne'], score: 4 },
    { maskId: 'fox', picks: ['ci', 'br', 'is', 'ke', 'in'], score: 3 },
];

/** The owl locked in first. */
const TIED_ROUND: { maskId: MaskId; score: number }[] = [
    { maskId: 'owl', score: 4 },
    { maskId: 'cat', score: 4 },
    { maskId: 'fox', score: 3 },
];

const Scores = ({ children }: { children: (row: (typeof PICKS)[number], index: number) => ReactNode }) => (
    <ul className="flex flex-col gap-6">
        {PICKS.map((row, i) => (
            <li key={row.maskId} className="flex h-34 items-center gap-7">
                <PlayerMask maskId={row.maskId} isDecorative className="size-32" />
                {children(row, i)}
            </li>
        ))}
    </ul>
);

const Finals = ({ rows, winnerAfter }: { rows: [MaskId, number, number][]; winnerAfter?: number }) => (
    <ul className="flex flex-col gap-6">
        {rows.map(([maskId, points, tokens], i) => (
            <li key={maskId} className="relative">
                {i === 0 && winnerAfter !== undefined && (
                    <Appear after={winnerAfter} className="absolute -inset-3 bg-brass" />
                )}
                <div className="relative flex h-34 w-[68rem] items-center gap-8 bg-felt-deep px-8 font-display text-[6rem] leading-none font-bold">
                    <PlayerMask maskId={maskId} isDecorative className="size-28" />
                    <span className="w-32 -translate-y-2 text-right">{points}</span>
                    <Appear after={1500} className="flex-1">
                        <TokenCount count={tokens} maxShown={3} className="text-[5.5rem]" />
                    </Appear>
                    <Pop after={3400} className="text-brass">
                        <span className="block -translate-y-2">{points + tokens}</span>
                    </Pop>
                </div>
            </li>
        ))}
    </ul>
);

const SCENES: Record<SceneId, () => ReactNode> = {
    flash: () => <Sequence startMs={600} stepMs={600} />,
    order: () => <Sequence startMs={300} stepMs={350} />,
    wait: () => (
        <div className="flex items-end gap-10 font-display text-[14rem] leading-none font-bold">
            {[5, 4, 3, 2, 1].map((second, i) => (
                <Appear key={second} after={400 + i * 900}>
                    {second}
                </Appear>
            ))}
        </div>
    ),
    grid: () => <Grid ringAfter={5000} />,
    trap: () => (
        <div className="flex gap-24">
            <RingedFlag code="ie" className="max-h-108 w-136" ringAfter={3500} />
            <RingedFlag code="ci" className="max-h-108 w-136" ringAfter={5000} ring="ember" />
        </div>
    ),
    pick: () => (
        <div className="flex items-center gap-14">
            <PlayerMask maskId="owl" isDecorative className="size-52" />
            <div className="flex flex-col items-center gap-10">
                <ul className="flex gap-7">
                    {EXAMPLE_TARGETS.map((code, i) => (
                        <li key={code}>
                            <RingedFlag code={code} className="w-48" ringAfter={1200 + i * 600} />
                        </li>
                    ))}
                </ul>
                <Pop after={5000} className="bg-felt-lit px-10 pt-5 pb-6 text-[3rem] leading-none font-bold text-white">
                    Lock in (5/5)
                </Pop>
            </div>
        </div>
    ),
    score: () => (
        <Scores>
            {({ picks, score }, row) => (
                <>
                    {picks.map((code) => (
                        <RingedFlag
                            key={code}
                            code={code}
                            className="w-34"
                            ringAfter={1200 + row * 500}
                            ring={EXAMPLE_TARGETS.includes(code) ? 'brass' : 'ember'}
                        />
                    ))}
                    <Pop
                        after={4000 + row * 400}
                        className="ml-4 w-28 text-right font-display text-[7rem] leading-none font-bold text-brass"
                    >
                        +{score}
                    </Pop>
                </>
            )}
        </Scores>
    ),
    token: () => (
        <ul className="flex flex-col gap-6">
            {TIED_ROUND.map(({ maskId, score }, row) => (
                <li key={maskId} className="flex h-34 items-center gap-7">
                    <PlayerMask maskId={maskId} isDecorative className="size-32" />
                    <span className="w-40 font-display text-[7rem] leading-none font-bold text-brass">+{score}</span>
                    <span className="block w-32">
                        {row === 0 && (
                            <Pop after={4500}>
                                <VictoryToken maskId={maskId} className="w-32" />
                            </Pop>
                        )}
                    </span>
                </li>
            ))}
        </ul>
    ),
    sweep: () => (
        <div className="flex items-center gap-12">
            <PlayerMask maskId="owl" isDecorative className="size-52" />
            <div className="flex flex-col items-center gap-10">
                <ul className="flex gap-7">
                    {EXAMPLE_TARGETS.map((code, i) => (
                        <li key={code}>
                            <RingedFlag code={code} className="w-40" ringAfter={600 + i * 400} />
                        </li>
                    ))}
                </ul>
                <div className="flex gap-10">
                    {[0, 1].map((i) => (
                        <Pop key={i} after={5000 + i * 500}>
                            <VictoryToken maskId="owl" className="w-44" />
                        </Pop>
                    ))}
                </div>
            </div>
        </div>
    ),
    finish: () => (
        <Finals
            winnerAfter={5200}
            rows={[
                ['owl', 12, 2],
                ['cat', 11, 1],
                ['fox', 9, 0],
            ]}
        />
    ),
    tiebreaker: () => (
        <div className="flex items-center gap-20">
            <PlayerMask maskId="owl" isDecorative className="size-80" />
            <Pop after={1500} className="font-display text-[9rem] leading-none font-bold text-brass">
                Tiebreaker
            </Pop>
            <PlayerMask maskId="cat" isDecorative className="size-80" />
        </div>
    ),
};

/** Three animals play the example round. Every scene is a still picture of its ending, which story.css animates towards. */
const FlagsStory = ({ sceneId }: StoryViewProps) => SCENES[sceneId as SceneId]();

export default FlagsStory;
