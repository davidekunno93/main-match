/** Build links with generatePath(PATHS.X, { roomCode }). Never hardcode them. */
export const PATHS = {
    HOME: '/',
    /** Big screen: lobby, game and results for one room. */
    HOST: '/host/:roomCode',
    /** Phones. This is the playlink. */
    PLAY: '/play/:roomCode',
} as const;
