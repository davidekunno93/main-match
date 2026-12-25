import { cn } from '@/utils/cn';

type TriangleProps = {
    direction: 'left' | 'right';
    className?: string;
};

const Triangle = ({ direction, className }: TriangleProps) => (
    <svg aria-hidden viewBox="0 0 48 72" className={cn(direction === 'left' && 'rotate-180', className)}>
        <path fill="currentColor" d="M0 0V72L48 36Z" />
    </svg>
);

export default Triangle;
