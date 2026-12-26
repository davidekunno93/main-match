import flagsAroundTheWorld from './flags-around-the-world';
import removeOne from './remove-one';
import sameOrDifferent from './same-or-different';
import upcomingGames from './upcoming';
import type { CatalogEntry, RegisteredGame } from './types';

/** Every playable game. Adding a game means adding it here, and removing its card from ./upcoming. */
export const GAMES: RegisteredGame[] = [removeOne, sameOrDifferent, flagsAroundTheWorld];

/** Every card in game selection, in order. */
export const CATALOG: CatalogEntry[] = [...GAMES, ...upcomingGames];

/** undefined if there is no such game, or it isn't built yet. */
export const getGame = (gameId: string | null) => GAMES.find((game) => game.id === gameId);

export const getCatalogEntry = (gameId: string) => CATALOG.find((entry) => entry.id === gameId);
