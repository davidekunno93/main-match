import Button from '@/components/Button';
import type { StoryScene } from '@/games/types';

type LeaderStoryProps = {
    scenes: StoryScene[];
    /** Which scene is on the TV. */
    index: number;
    onMove: (step: 1 | -1) => void;
    onClose: () => void;
};

/** The remote control for the story on the TV. It also plays by itself. */
const LeaderStory = ({ scenes, index, onMove, onClose }: LeaderStoryProps) => {
    const isLast = index === scenes.length - 1;

    return (
        <div className="flex flex-1 flex-col gap-6">
            <h1 className="font-display text-5xl leading-none font-bold">How to play</h1>
            <p className="text-lg font-semibold">
                Part {index + 1} of {scenes.length}, now on the TV
            </p>
            <p className="text-2xl leading-snug text-host">{scenes[index]?.text}</p>
            <div className="mt-auto flex flex-col gap-4.5">
                <Button onClick={() => onMove(1)}>{isLast ? 'Finish' : 'Next'}</Button>
                <Button variant="secondary" disabled={index === 0} onClick={() => onMove(-1)}>
                    Back
                </Button>
                <Button variant="secondary" onClick={onClose}>
                    Close the rules
                </Button>
            </div>
        </div>
    );
};

export default LeaderStory;
