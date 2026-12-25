import { createInitialRoom } from './roomReducer';
import { createSnapshot } from './roomViews';
import { transport } from './transport';

export const ROOM_CODE_LENGTH = 4;
// No vowels, so codes can't spell words. No C, J, L, Q or X, which are hard to tell apart in the display font.
const CODE_LETTERS = 'BDFGHKMNPRSTVWZ';
const MAX_ATTEMPTS = 20;
const OPEN_ROOM_KEY = 'main-match:hosted-room';

const generateRoomCode = () => {
    const pickLetter = () => CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)];
    return Array.from({ length: ROOM_CODE_LENGTH }, pickLetter).join('');
};

const findOrCreateRoom = async () => {
    const openCode = sessionStorage.getItem(OPEN_ROOM_KEY);
    if (openCode && (await transport.loadRoom(openCode))) return openCode;

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
        const code = generateRoomCode();
        if (await transport.createRoom(createSnapshot(createInitialRoom(code)))) {
            sessionStorage.setItem(OPEN_ROOM_KEY, code);
            return code;
        }
    }
    throw new Error('Could not find a free room code');
};

let pending: Promise<string> | undefined;

/** Returns the room this tab already hosts, or opens a new one. Calls made together share one room. */
export const openRoom = () => {
    pending ??= findOrCreateRoom().finally(() => {
        pending = undefined;
    });
    return pending;
};
