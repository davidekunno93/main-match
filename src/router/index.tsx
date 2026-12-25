import { createBrowserRouter } from 'react-router-dom';
import { PATHS } from '@/constants/routes';
import HomePage from '@/pages/Home/HomePage';
import HostPage from '@/pages/Host/HostPage';
import PlayPage from '@/pages/Play/PlayPage';
import ErrorPage from './ErrorPage';

export const router = createBrowserRouter([
    {
        errorElement: <ErrorPage />,
        children: [
            { path: PATHS.HOME, element: <HomePage /> },
            { path: PATHS.HOST, element: <HostPage /> },
            { path: PATHS.PLAY, element: <PlayPage /> },
        ],
    },
]);
