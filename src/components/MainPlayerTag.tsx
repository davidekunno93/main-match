import { cn } from '@/utils/cn';

/** Marks the leader. Sized for phones by default. */
const MainPlayerTag = ({ className }: { className?: string }) => (
    <span
        className={cn('bg-brass px-3 pt-1.5 pb-2 text-lg leading-none font-bold whitespace-nowrap text-ink', className)}
    >
        Main player
    </span>
);

export default MainPlayerTag;
