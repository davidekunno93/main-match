import type { StoryScene } from '../types';

/** One round told from start to finish. FlagsStory draws each scene, and its flags must match this text. */
export const scenes = [
    { id: 'flash', seconds: 9, text: 'Ten flags flash past on the TV, one second each.' },
    { id: 'order', seconds: 7, text: 'If they play more than once, they always come in the same order.' },
    { id: 'wait', seconds: 6, text: 'Then the screen goes blank for five seconds. Remember the flags.' },
    { id: 'grid', seconds: 9, text: 'Next, a wall of 25 flags appears. Five of them were in the ten you saw.' },
    {
        id: 'trap',
        seconds: 9,
        text: "Watch out for look-alikes. You saw Ireland, on the left. The other one is Côte d'Ivoire.",
    },
    { id: 'pick', seconds: 8, text: 'On your phone, secretly pick five flags within a minute, then lock them in.' },
    {
        id: 'score',
        seconds: 9,
        text: 'Every right flag scores 1 point. A wrong one costs nothing, so always pick five.',
    },
    {
        id: 'token',
        seconds: 9,
        text: 'The best score wins the round, and a victory token. If it is a tie, whoever locked in first gets it.',
    },
    {
        id: 'sweep',
        seconds: 9,
        text: 'If you are the only one to find all five, that is a clean sweep. You get two tokens instead of one.',
    },
    {
        id: 'finish',
        seconds: 9,
        text: 'At the end, each token adds 1 point. The player with the most points wins the game.',
    },
    { id: 'tiebreaker', seconds: 7, text: 'If first place is tied, those players play one more round to settle it.' },
] as const satisfies StoryScene[];

export type SceneId = (typeof scenes)[number]['id'];
