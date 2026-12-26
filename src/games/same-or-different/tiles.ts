/** Each property is stored as 0, 1 or 2, an index into its names below. */
export type Value = 0 | 1 | 2;
export type Tile = { shape: Value; color: Value; background: Value };
/** Board positions 1 to 9, lowest first. */
export type Triplet = [number, number, number];

export const PROPERTIES = ['shape', 'color', 'background'] as const;
export type Property = (typeof PROPERTIES)[number];

export const VALUE_NAMES = {
    shape: ['triangle', 'circle', 'square'],
    color: ['red', 'yellow', 'blue'],
    background: ['black', 'white', 'gray'],
} as const satisfies Record<Property, readonly string[]>;

const VALUES: Value[] = [0, 1, 2];

export const DECK: Tile[] = VALUES.flatMap((shape) =>
    VALUES.flatMap((color) => VALUES.map((background) => ({ shape, color, background }))),
);

export const describeTile = ({ shape, color, background }: Tile) =>
    `${VALUE_NAMES.color[color]} ${VALUE_NAMES.shape[shape]} on ${VALUE_NAMES.background[background]}`;

/** Three values are all the same or all different exactly when they add up to a multiple of 3. Expects three different tiles. */
export const isTriplet = (a: Tile, b: Tile, c: Tile) =>
    PROPERTIES.every((property) => (a[property] + b[property] + c[property]) % 3 === 0);

export const findAllTriplets = (board: Tile[]): Triplet[] =>
    board.flatMap((a, i) =>
        board
            .slice(i + 1)
            .flatMap((b, j) =>
                board
                    .slice(i + j + 2)
                    .flatMap((c, k): Triplet[] => (isTriplet(a, b, c) ? [[i + 1, i + j + 2, i + j + k + 3]] : [])),
            ),
    );

export const isSameTriplet = (a: Triplet, b: Triplet) => a.every((position, i) => position === b[i]);

export const formatTriplet = (positions: Triplet) => positions.join(' · ');

/** Every property that breaks the rule, e.g. "Background: two black, one white". Empty for a valid triplet. */
export const explainMistake = (tiles: Tile[]) =>
    PROPERTIES.flatMap((property) => {
        const values = tiles.map((tile) => tile[property]);
        const pair = values.find((value, i) => values.indexOf(value) !== i);
        const odd = values.find((value) => value !== pair);
        if (pair === undefined || odd === undefined) return [];
        const names = VALUE_NAMES[property];
        const label = property[0]!.toUpperCase() + property.slice(1);
        return [`${label}: two ${names[pair]}${property === 'shape' ? 's' : ''}, one ${names[odd]}`];
    });

const shuffle = <T>(items: T[], random: () => number) => {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
    }
    return shuffled;
};

/** Nine different tiles, dealt again until the number of triplets is in range. About 95% are right first time. */
export const createBoard = (minTriplets: number, maxTriplets: number, random = Math.random): Tile[] => {
    for (;;) {
        const board = shuffle(DECK, random).slice(0, 9);
        const count = findAllTriplets(board).length;
        if (count >= minTriplets && count <= maxTriplets) return board;
    }
};
