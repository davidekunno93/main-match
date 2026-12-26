import { lazy } from 'react';
import { defineGame } from '../types';
import cardArt from './card.svg';
import {
    createInitialState,
    getPrivateState,
    getPublicState,
    getScores,
    getTiebreaks,
    getTokens,
    reduce,
    settings,
} from './logic';
import { scenes } from './story';

const flagsAroundTheWorld = defineGame({
    id: 'flags-around-the-world',
    name: 'Flags Around the World',
    category: 'Memory',
    howToPlay:
        'Ten flags flash past, one second each. Then find the five you saw, hidden in a wall of 25. One point for each.',
    minPlayers: 2,
    maxPlayers: 8,
    cardArt,
    RulesView: lazy(() => import('./FlagsRules')),
    story: { scenes, View: lazy(() => import('./FlagsStory')) },
    settings,
    createInitialState,
    reduce,
    isOver: (state) => state.isOver,
    getScores,
    getTokens,
    getTiebreaks,
    getPublicState,
    getPrivateState,
    HostView: lazy(() => import('./FlagsHost')),
    ControllerView: lazy(() => import('./FlagsController')),
});

export default flagsAroundTheWorld;
