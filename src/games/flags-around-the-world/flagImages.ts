import { useEffect, useState } from 'react';
import { FLAG_POOL } from './flagData';

const IMAGES = import.meta.glob<string>(['/node_modules/flag-icons/flags/4x3/*.svg', '!**/*-*.svg'], {
    eager: true,
    query: '?url',
    import: 'default',
});

export const getFlagImage = (code: string) => IMAGES[`/node_modules/flag-icons/flags/4x3/${code}.svg`];

/** Don't hold up the game for longer than this, even on a bad connection. */
const MAX_WAIT_MS = 15_000;

let loading: Promise<void> | undefined;
/** Kept, so the browser doesn't let go of them. */
const loaded: HTMLImageElement[] = [];

const loadImage = (code: string) =>
    new Promise<void>((resolve) => {
        const image = new Image();
        image.onload = image.onerror = () => resolve();
        image.src = getFlagImage(code) ?? '';
        loaded.push(image);
    });

/** Fetches every flag, not just the ones coming up, so what it loads gives nothing away. */
const loadAllFlags = () => {
    loading ??= Promise.race([
        Promise.all(FLAG_POOL.map(loadImage)).then(() => {}),
        new Promise<void>((resolve) => {
            setTimeout(resolve, MAX_WAIT_MS);
        }),
    ]);
    return loading;
};

/** Loads the flags ahead of time. Each is up for only a second, so a late one would ruin the round. */
export const useFlagsLoaded = () => {
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        let isActive = true;
        void loadAllFlags().then(() => {
            if (isActive) setIsLoaded(true);
        });
        return () => {
            isActive = false;
        };
    }, []);

    return isLoaded;
};
