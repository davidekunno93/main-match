import ConfirmDialog from '@/dialog/ConfirmDialog';
import { useDialog } from '@/dialog/useDialog';
import { cn } from '@/utils/cn';

type CloseRoomButtonProps = {
    onClose: () => void;
    className?: string;
};

/** Ends the session for everyone, after asking. Hidden until the pointer enters the nearest `group`. */
const CloseRoomButton = ({ onClose, className }: CloseRoomButtonProps) => {
    const { openDialog } = useDialog();

    const handleClick = () =>
        openDialog(
            <ConfirmDialog
                title="Close the room?"
                confirmLabel="Close it"
                cancelLabel="Keep it open"
                onConfirm={onClose}
            >
                This ends the session for everyone.
            </ConfirmDialog>,
        );

    return (
        <button
            type="button"
            onClick={handleClick}
            className={cn(
                'text-[2rem] leading-[1.2] font-semibold underline underline-offset-4 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100',
                className,
            )}
        >
            Close room
        </button>
    );
};

export default CloseRoomButton;
