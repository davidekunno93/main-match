import type { StoryScene } from '../types';

/** One round told from start to finish. SameOrDifferentStory draws each scene, and its numbers must match this text. */
export const scenes = [
    { id: 'board', seconds: 6, text: 'Each round, nine tiles appear on the TV and on every phone.' },
    { id: 'tile', seconds: 7, text: 'Every tile has a shape, a color and a background.' },
    {
        id: 'rule',
        seconds: 10,
        text: 'You are looking for a triplet: three tiles where each of those is all the same or all different.',
    },
    {
        id: 'different',
        seconds: 8,
        text: 'These have nothing in common. All different, three times over, so they count too.',
    },
    {
        id: 'wrong',
        seconds: 9,
        text: 'But two the same and one different never works. Here, two backgrounds are black and one is white.',
    },
    { id: 'find', seconds: 8, text: 'Everyone hunts at once. The first to submit a triplet scores 1 point.' },
    { id: 'mistake', seconds: 7, text: 'Get it wrong and you lose 1 point, and have to sit out for 3 seconds.' },
    { id: 'reuse', seconds: 7, text: 'The tiles stay where they are, so one tile can be in several triplets.' },
    {
        id: 'complete',
        seconds: 9,
        text: 'Think there are none left? Call Complete. If you are right, you score 3 points and end the round.',
    },
    {
        id: 'early',
        seconds: 10,
        text: 'If you are wrong, you lose 1 point, and nobody can call it again until another triplet is found.',
    },
    {
        id: 'token',
        seconds: 11,
        text: 'The most triplets in a round wins a victory token. If that player also called Complete, they win two.',
    },
    {
        id: 'finish',
        seconds: 9,
        text: 'At the end, each token adds 1 point. The player with the most points wins the game.',
    },
] as const satisfies StoryScene[];

export type SceneId = (typeof scenes)[number]['id'];
