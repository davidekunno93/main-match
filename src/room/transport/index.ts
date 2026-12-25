import { createFirebaseTransport } from './firebaseTransport';
import { localTransport } from './localTransport';
import type { RoomTransport } from './types';

const {
    VITE_FIREBASE_API_KEY: apiKey,
    VITE_FIREBASE_AUTH_DOMAIN: authDomain,
    VITE_FIREBASE_DATABASE_URL: databaseURL,
    VITE_FIREBASE_PROJECT_ID: projectId,
    VITE_FIREBASE_APP_ID: appId,
    VITE_USE_FIREBASE_EMULATOR: useEmulator,
} = import.meta.env;

/** The one place that picks a backend: Firebase once .env.local is filled in, otherwise tabs of one browser. */
export const transport: RoomTransport = databaseURL
    ? createFirebaseTransport({ apiKey, authDomain, databaseURL, projectId, appId }, useEmulator === 'true')
    : localTransport;
