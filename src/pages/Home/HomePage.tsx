import { useState } from 'react';
import JoinByCode from './JoinByCode';
import OpenRoom from './OpenRoom';

/** Phones and small tablets. A TV or laptop has a mouse, a remote, or a bigger screen. */
const PHONE_QUERY = '(pointer: coarse) and (max-width: 1024px)';

/** Opens a room on a big screen. On a phone, asks which room to join. */
const HomePage = () => {
    const [isHosting, setIsHosting] = useState(() => !window.matchMedia(PHONE_QUERY).matches);

    return isHosting ? <OpenRoom /> : <JoinByCode onHost={() => setIsHosting(true)} />;
};

export default HomePage;
