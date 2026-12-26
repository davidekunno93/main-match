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

const sameOrDifferent = defineGame({
    id: 'same-or-different',
    name: 'Same or Different',
    category: 'Sharp eyes',
    howToPlay:
        'Find three tiles whose shape, color and background are each all the same or all different. No triplets left? Call Complete for bonus points.',
    minPlayers: 2,
    maxPlayers: 8,
    cardArt,
    RulesView: lazy(() => import('./SameOrDifferentRules')),
    story: { scenes, View: lazy(() => import('./SameOrDifferentStory')) },
    settings,
    createInitialState,
    reduce,
    isOver: (state) => state.isOver,
    getScores,
    getTokens,
    getTiebreaks,
    getPublicState,
    getPrivateState,
    HostView: lazy(() => import('./SameOrDifferentHost')),
    ControllerView: lazy(() => import('./SameOrDifferentController')),
});

export default sameOrDifferent;
