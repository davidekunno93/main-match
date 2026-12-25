import type { CatalogEntry } from '../types';
import houseCard from './house-card.svg';
import numberWall from './number-wall.svg';
import strikeOut from './strike-out.svg';
import threeDoors from './three-doors.svg';
import twoFaced from './two-faced.svg';

/**
 * Games with a card but no gameplay yet. They show as "Coming soon" and can't be picked.
 * When one is built, move its text and card art into its own game folder.
 */
const upcomingGames: CatalogEntry[] = [
    {
        id: 'strike-out',
        name: 'Strike Out',
        category: 'Bluffing',
        cardArt: strikeOut,
        howToPlay:
            'Everyone picks a number in secret. Match someone else and you are both struck out. The highest number left standing scores.',
    },
    {
        id: 'number-wall',
        name: 'Number Wall',
        category: 'Numbers',
        cardArt: numberWall,
        howToPlay:
            'The wall fills with numbers and a target appears. Find three in a row that make it, and call it before anyone else does.',
    },
    {
        id: 'two-faced',
        name: 'Two Faced',
        category: 'Reading people',
        cardArt: twoFaced,
        howToPlay:
            'Play two cards where the whole table can see them. Then take one back, and hope nobody guessed which.',
    },
    {
        id: 'house-card',
        name: 'House Card',
        category: 'Nerve',
        cardArt: houseCard,
        howToPlay:
            'You can see the house card but not your own. Higher or lower? Bet as many chips as you can stand to lose.',
    },
    {
        id: 'three-doors',
        name: 'Three Doors',
        category: 'Trust',
        cardArt: threeDoors,
        howToPlay:
            'Talk it over, then each choose a door in secret. Whoever picked the same door splits what is behind it.',
    },
];

export default upcomingGames;
