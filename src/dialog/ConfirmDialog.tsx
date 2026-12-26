import { useEffect, useId, useRef } from 'react';
import Button from '@/components/Button';
import { useDialog } from './useDialog';

type ConfirmDialogProps = {
    title: string;
    children: React.ReactNode;
    confirmLabel: string;
    cancelLabel: string;
    onConfirm: () => void;
    /** Also called when the dialog is dismissed with Escape or the phone's back button. */
    onCancel?: () => void;
};

/** Asks before something that can't be undone. The safe answer has focus. */
const ConfirmDialog = ({ title, children, confirmLabel, cancelLabel, onConfirm, onCancel }: ConfirmDialogProps) => {
    const { closeDialog } = useDialog();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const cancelRef = useRef<HTMLButtonElement>(null);
    const titleId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;
        dialog?.showModal();
        cancelRef.current?.focus();
        return () => dialog?.close();
    }, []);

    const handleConfirm = () => {
        closeDialog();
        onConfirm();
    };
    const handleCancel = () => {
        closeDialog();
        onCancel?.();
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onCancel={(e) => {
                e.preventDefault();
                handleCancel();
            }}
            className="m-auto w-[calc(100%-3rem)] max-w-md p-6 surface-night shadow-[0_0_0_4px_var(--color-brass)] backdrop:bg-shade/80"
        >
            <h2 id={titleId} className="font-display text-4xl leading-none font-bold">
                {title}
            </h2>
            <p className="mt-4 text-xl leading-snug">{children}</p>
            <div className="mt-6 grid grid-cols-2 items-start gap-3.5">
                <Button variant="danger" onClick={handleConfirm}>
                    {confirmLabel}
                </Button>
                <Button ref={cancelRef} variant="secondary" className="min-h-16" onClick={handleCancel}>
                    {cancelLabel}
                </Button>
            </div>
        </dialog>
    );
};

export default ConfirmDialog;
