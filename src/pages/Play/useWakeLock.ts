import { useEffect } from 'react';

/** Keeps the phone's screen on, since a sleeping phone drops its connection. Needs https; does nothing without it. */
export const useWakeLock = () => {
    useEffect(() => {
        if (!('wakeLock' in navigator)) return;
        let isActive = true;
        let lock: WakeLockSentinel | undefined;

        const requestLock = async () => {
            if (document.visibilityState !== 'visible') return;
            try {
                const granted = await navigator.wakeLock.request('screen');
                if (isActive) lock = granted;
                else void granted.release();
            } catch {
                // Refused, e.g. in battery saver. The game still works.
            }
        };

        void requestLock();
        // The browser drops the lock whenever the page is hidden.
        document.addEventListener('visibilitychange', requestLock);
        return () => {
            isActive = false;
            document.removeEventListener('visibilitychange', requestLock);
            void lock?.release();
        };
    }, []);
};
