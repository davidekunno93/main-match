import { lazy } from 'react';
import { defineGame } from '../types';
import cardArt from './card.svg';
import { createInitialState, reduce, settings } from './logic';

/** Sample game. It exists to show the pattern, so delete it once real games are in. */
const tapRace = defineGame({
    id: 'tap-race',
    name: 'Tap Race',
    category: 'Speed',
    howToPlay: 'Hammer the button on your phone until the clock runs out. Most taps takes it.',
    minPlayers: 2,
    maxPlayers: 8,
    cardArt,
    RulesView: lazy(() => import('./TapRaceRules')),
    settings,
    createInitialState,
    reduce,
    isOver: (state) => state.isOver,
    getScores: (state) => state.taps,
    // Nothing to hide in this game.
    getPublicState: (state) => state,
    getPrivateState: () => null,
    HostView: lazy(() => import('./TapRaceHost')),
    ControllerView: lazy(() => import('./TapRaceController')),
});

export default tapRace;
