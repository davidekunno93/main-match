import { cn } from '@/utils/cn';
import Flag from './Flag';

type HostGridProps = {
    grid: string[];
    /** The right answers shown so far. */
    correct: string[];
    /** The wrong flag that caught the most players, while the TV talks about it. */
    trap: string | null;
};

const HostGrid = ({ grid, correct, trap }: HostGridProps) => (
    <ol className="grid h-full max-h-[48rem] grid-cols-5 grid-rows-5 gap-4">
        {grid.map((code, i) => (
            <li
                key={code}
                aria-label={`Flag ${i + 1}`}
                className={cn(
                    'grid aspect-4/3 h-full min-h-0 place-items-center',
                    correct.includes(code) && 'shadow-[0_0_0_0.7rem_var(--color-brass)]',
                    code === trap && 'shadow-[0_0_0_0.7rem_var(--color-ember)]',
                )}
            >
                <Flag code={code} className="h-full" />
            </li>
        ))}
    </ol>
);

export default HostGrid;
