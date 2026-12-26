import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import DialogProvider from './dialog/DialogProvider';
import { router } from './router';
import { addHomeBehindPlaylink } from './router/addHomeBehindPlaylink';
import '@fontsource/barlow-semi-condensed/latin-500.css';
import '@fontsource/barlow-semi-condensed/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import '@fontsource-variable/grenze-gotisch';
import './main.css';

await addHomeBehindPlaylink(router);

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <DialogProvider>
            <RouterProvider router={router} />
        </DialogProvider>
    </StrictMode>,
);
