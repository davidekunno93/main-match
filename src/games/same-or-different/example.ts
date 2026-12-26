import type { Tile } from './tiles';

const tile = (color: Tile['color'], shape: Tile['shape'], background: Tile['background']): Tile => ({
    shape,
    color,
    background,
});

/** The board from the rules, for teaching. Its triplets are 1-2-4, 3-5-8, 4-5-6 and 4-7-8. */
export const EXAMPLE_BOARD: Tile[] = [
    tile(2, 0, 1),
    tile(0, 1, 0),
    tile(2, 1, 1),
    tile(1, 2, 2),
    tile(0, 2, 2),
    tile(2, 2, 2),
    tile(1, 1, 1),
    tile(1, 0, 0),
    tile(1, 2, 0),
];
