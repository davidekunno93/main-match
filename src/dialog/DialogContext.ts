import { createContext } from 'react';

type DialogContextValue = {
    /** Replaces the open dialog, if there is one. */
    openDialog: (dialog: React.ReactElement) => void;
    closeDialog: () => void;
};

export const DialogContext = createContext<DialogContextValue | null>(null);
