/** The masks players can choose. One of each per room, so this is also the most players a room can hold. */
export const MASKS = [
    { id: 'fox', name: 'Fox' },
    { id: 'hare', name: 'Hare' },
    { id: 'owl', name: 'Owl' },
    { id: 'stag', name: 'Stag' },
    { id: 'crow', name: 'Crow' },
    { id: 'cat', name: 'Cat' },
    { id: 'ram', name: 'Ram' },
    { id: 'moth', name: 'Moth' },
] as const;

export type MaskId = (typeof MASKS)[number]['id'];

export const MAX_ROOM_PLAYERS = MASKS.length;

export const getMask = (maskId: MaskId) => MASKS.find((mask) => mask.id === maskId) ?? MASKS[0];

/** For data from phones, which can't be trusted. */
export const isMaskId = (value: unknown): value is MaskId => MASKS.some((mask) => mask.id === value);
