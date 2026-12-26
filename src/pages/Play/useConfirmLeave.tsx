import { useCallback, useEffect } from 'react';
import { useBlocker } from 'react-router-dom';
import ConfirmDialog from '@/dialog/ConfirmDialog';
import { useDialog } from '@/dialog/useDialog';

type ConfirmLeaveOptions = {
    /** False when there is nothing to leave, such as a room that has closed. */
    isInRoom: boolean;
    /** What leaving means for this player right now. */
    warning: string;
    /** Gives up the seat, if there is one. */
    onLeave: () => void;
};

/** Asks before leaving the room, whether by the phone's back button or by the returned function. */
export const useConfirmLeave = ({ isInRoom, warning, onLeave }: ConfirmLeaveOptions) => {
    const { openDialog } = useDialog();
    const blocker = useBlocker(
        ({ currentLocation, nextLocation }) => isInRoom && currentLocation.pathname !== nextLocation.pathname,
    );

    const askToLeave = useCallback(
        (onConfirm: () => void, onCancel?: () => void) =>
            openDialog(
                <ConfirmDialog
                    title="Leave the room?"
                    confirmLabel="Leave"
                    cancelLabel="Stay"
                    onConfirm={onConfirm}
                    onCancel={onCancel}
                >
                    {warning}
                </ConfirmDialog>,
            ),
        [openDialog, warning],
    );

    useEffect(() => {
        if (blocker.state !== 'blocked') return;
        askToLeave(() => {
            onLeave();
            blocker.proceed();
        }, blocker.reset);
    }, [blocker, askToLeave, onLeave]);

    return () => askToLeave(onLeave);
};
