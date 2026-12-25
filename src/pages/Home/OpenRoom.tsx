import { useEffect, useState } from 'react';
import { generatePath, useNavigate } from 'react-router-dom';
import { PATHS } from '@/constants/routes';
import { openRoom } from '@/room/openRoom';

const OpenRoom = () => {
    const navigate = useNavigate();
    const [error, setError] = useState<Error>();

    useEffect(() => {
        let isActive = true;
        openRoom()
            .then((roomCode) => isActive && navigate(generatePath(PATHS.HOST, { roomCode }), { replace: true }))
            .catch(setError);
        return () => {
            isActive = false;
        };
    }, [navigate]);

    // Handled by the router's error page.
    if (error) throw error;
    return null;
};

export default OpenRoom;
