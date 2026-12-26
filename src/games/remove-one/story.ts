import type { StoryScene } from '../types';

/** One round told from start to finish. RemoveOneStory draws each scene, and its numbers must match this text. */
export const scenes = [
    { id: 'deal', seconds: 7, text: 'Everyone gets the same eight cards, numbered 1 to 8.' },
    { id: 'pick', seconds: 6, text: 'Each round, you secretly pick two cards to show.' },
    { id: 'show', seconds: 6, text: 'Then all the pairs are turned over together.' },
    {
        id: 'choose',
        seconds: 9,
        text: 'Look at what everyone could play. Then remove one of your cards and play the other.',
    },
    { id: 'reveal', seconds: 7, text: 'The lowest card played wins the round, unless someone else played it too.' },
    { id: 'cancel', seconds: 7, text: 'The Owl and the Cat both played a 2. Matching cards cancel out.' },
    {
        id: 'winner',
        seconds: 8,
        text: "So the next lowest card that only one player played wins. That's the Fox, with a 3.",
    },
    {
        id: 'score',
        seconds: 8,
        text: "The winner scores points equal to the card's value, plus a victory token worth 1 more point.",
    },
    { id: 'discard', seconds: 6, text: 'Every card that was played is used up, win or lose.' },
    {
        id: 'lock',
        seconds: 8,
        text: "The card you showed but didn't play is locked for the next round. Then you can use it again.",
    },
    { id: 'finish', seconds: 8, text: 'After the last round, the player with the most points wins the game.' },
] as const satisfies StoryScene[];

export type SceneId = (typeof scenes)[number]['id'];
