import { FLAG_POOL, LOOKALIKES, NEAR_IDENTICAL } from './flagData';

export const FLAG_CONFIG = {
    SEQUENCE_LENGTH: 10,
    GRID_SIZE: 25,
    /** Grid flags that were in the sequence. Also how many each player picks. */
    TARGET_COUNT: 5,
    MAX_LOOKALIKE_DECOYS: 10,
    /** Flags reused from earlier rounds' sequences. */
    MAX_CALLBACK_DECOYS: 3,
} as const;

export type FlagRound = {
    /** In the order they are shown. */
    sequence: string[];
    /** The ones that are also in the grid. */
    targets: string[];
    grid: string[];
};

const shuffle = <T>(items: T[]) => {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
    }
    return shuffled;
};

/** Every flag in a look-alike group with one of these, themselves included. */
export const getLookalikes = (flags: string[]) => [
    ...new Set(LOOKALIKES.filter((group) => group.some((flag) => flags.includes(flag))).flat()),
];

/** used: every sequence flag from earlier rounds. They never come up again, except as decoys. */
export const createFlagRound = (used: string[], hasLookalikes: boolean): FlagRound => {
    const { SEQUENCE_LENGTH, GRID_SIZE, TARGET_COUNT, MAX_LOOKALIKE_DECOYS, MAX_CALLBACK_DECOYS } = FLAG_CONFIG;
    const inRound = new Set<string>();
    const isClashing = (flag: string) =>
        NEAR_IDENTICAL.some((group) => group.includes(flag) && group.some((other) => inRound.has(other)));
    const take = (candidates: string[], count: number) => {
        const taken: string[] = [];
        for (const flag of shuffle(candidates)) {
            if (taken.length >= count) break;
            if (inRound.has(flag) || isClashing(flag)) continue;
            inRound.add(flag);
            taken.push(flag);
        }
        return taken;
    };

    const sequence = take(
        FLAG_POOL.filter((flag) => !used.includes(flag)),
        SEQUENCE_LENGTH,
    );
    const targets = shuffle(sequence).slice(0, TARGET_COUNT);

    const lookalikes = getLookalikes(sequence);
    const canUse = (flag: string) => hasLookalikes || !lookalikes.includes(flag);
    const decoys = hasLookalikes ? take(lookalikes, MAX_LOOKALIKE_DECOYS) : [];
    decoys.push(...take(used.filter(canUse), MAX_CALLBACK_DECOYS));
    decoys.push(...take(FLAG_POOL.filter(canUse), GRID_SIZE - TARGET_COUNT - decoys.length));

    return { sequence, targets, grid: shuffle([...targets, ...decoys]) };
};
