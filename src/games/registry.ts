import tapRace from './tap-race';
import upcomingGames from './upcoming';
import type { CatalogEntry, RegisteredGame } from './types';

/** Every playable game. Adding a game means adding it here, and removing its card from ./upcoming. */
export const GAMES: RegisteredGame[] = [tapRace];

/** Every card in game selection, in order. */
export const CATALOG: CatalogEntry[] = [...upcomingGames, ...GAMES];

/** undefined if there is no such game, or it isn't built yet. */
export const getGame = (gameId: string | null) => GAMES.find((game) => game.id === gameId);

export const getCatalogEntry = (gameId: string) => CATALOG.find((entry) => entry.id === gameId);
