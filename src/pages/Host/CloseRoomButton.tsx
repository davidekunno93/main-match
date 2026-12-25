import { cn } from '@/utils/cn';

type CloseRoomButtonProps = {
    onClose: () => void;
    className?: string;
};

/** Ends the session for everyone. Hidden until the pointer enters the nearest `group`. */
const CloseRoomButton = ({ onClose, className }: CloseRoomButtonProps) => (
    <button
        type="button"
        onClick={onClose}
        className={cn(
            'text-[2rem] leading-[1.2] font-semibold underline underline-offset-4 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100',
            className,
        )}
    >
        Close room
    </button>
);

export default CloseRoomButton;
