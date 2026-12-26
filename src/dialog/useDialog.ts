import { useContext } from 'react';
import { DialogContext } from './DialogContext';

export const useDialog = () => {
    const context = useContext(DialogContext);
    if (!context) throw new Error('useDialog needs a DialogProvider above it');
    return context;
};
