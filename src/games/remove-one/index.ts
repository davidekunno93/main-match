import { lazy } from 'react';
import { defineGame } from '../types';
import cardArt from './card.svg';
import { createInitialState, getPrivateState, getPublicState, getScores, getTokens, reduce, settings } from './logic';
import { scenes } from './story';

const removeOne = defineGame({
    id: 'remove-one',
    name: 'Remove One',
    category: 'Reading people',
    howToPlay:
        'Show two numbers from 1 to 8, then secretly remove one and play the other. The lowest number nobody else plays scores its points and a victory token.',
    minPlayers: 2,
    maxPlayers: 8,
    cardArt,
    RulesView: lazy(() => import('./RemoveOneRules')),
    story: { scenes, View: lazy(() => import('./RemoveOneStory')) },
    settings,
    createInitialState,
    reduce,
    isOver: (state) => state.isOver,
    getScores,
    getTokens,
    getPublicState,
    getPrivateState,
    HostView: lazy(() => import('./RemoveOneHost')),
    ControllerView: lazy(() => import('./RemoveOneController')),
});

export default removeOne;
