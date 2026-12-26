import { useState } from 'react';
import { isPhone } from '@/utils/isPhone';
import JoinByCode from './JoinByCode';
import OpenRoom from './OpenRoom';

/** Opens a room on a big screen. On a phone, asks which room to join. */
const HomePage = () => {
    const [isHosting, setIsHosting] = useState(() => !isPhone());

    return isHosting ? <OpenRoom /> : <JoinByCode onHost={() => setIsHosting(true)} />;
};

export default HomePage;
