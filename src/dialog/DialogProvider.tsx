import { useMemo, useState } from 'react';
import { DialogContext } from './DialogContext';

/** Shows one dialog at a time, above every page. */
const DialogProvider = ({ children }: { children: React.ReactNode }) => {
    const [dialog, setDialog] = useState<React.ReactElement | null>(null);
    // Stable, so effects can depend on it.
    const value = useMemo(() => ({ openDialog: setDialog, closeDialog: () => setDialog(null) }), []);

    return (
        <DialogContext value={value}>
            {children}
            {dialog}
        </DialogContext>
    );
};

export default DialogProvider;
