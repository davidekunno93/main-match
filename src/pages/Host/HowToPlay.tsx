import { Suspense, useEffect } from 'react';
import type { GameStory } from '@/games/types';
import { cn } from '@/utils/cn';
import HostHeader from './HostHeader';
import './how-to-play.css';

type HowToPlayProps = {
    story: GameStory;
    /** Which scene is on. */
    index: number;
    gameName: string;
    roomCode: string;
    /** Must be stable, or the scene's timer starts over. */
    onSceneEnd: (index: number) => void;
};

/** Plays a game's story like a video. The leader can move through it from their phone. */
const HowToPlay = ({ story, index, gameName, roomCode, onSceneEnd }: HowToPlayProps) => {
    const scene = story.scenes[index];
    const seconds = scene?.seconds ?? 0;

    useEffect(() => {
        const timer = setTimeout(() => onSceneEnd(index), seconds * 1000);
        return () => clearTimeout(timer);
    }, [index, seconds, onSceneEnd]);

    if (!scene) return null;

    return (
        <>
            <HostHeader title={`How to play ${gameName}`} roomCode={roomCode} />
            <div
                aria-hidden
                className="flex min-h-0 flex-[540] items-center justify-center overflow-hidden surface-felt shadow-[inset_0_0.5rem_0_var(--color-felt-deep)]"
            >
                <Suspense>
                    <story.View key={scene.id} sceneId={scene.id} />
                </Suspense>
            </div>
            <div className="flex flex-[324] flex-col items-center justify-center gap-10 surface-night">
                <p
                    aria-live="polite"
                    className="flex min-h-[2.1em] w-[108rem] items-center font-display text-[5rem] leading-[1.05] font-bold text-balance text-host"
                >
                    {scene.text}
                </p>
                <div aria-hidden className="flex w-[108rem] gap-3">
                    {story.scenes.map(({ id }, i) => (
                        <span key={id} className="h-2.5 flex-1 overflow-hidden bg-slab">
                            {i <= index && (
                                <span
                                    className={cn('block h-full bg-host', i === index && 'how-to-play-progress')}
                                    style={{ animationDuration: `${seconds}s` }}
                                />
                            )}
                        </span>
                    ))}
                </div>
            </div>
        </>
    );
};

export default HowToPlay;
