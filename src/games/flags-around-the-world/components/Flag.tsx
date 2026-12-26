import { cn } from '@/utils/cn';
import { getFlagImage } from '../flagImages';
import './flag.css';

/** Whole, never cropped. It has no label, because naming the country would give the answer away. Set the width with className. */
const Flag = ({ code, className }: { code: string; className?: string }) => (
    <img
        src={getFlagImage(code)}
        alt=""
        draggable={false}
        className={cn(
            'pointer-events-none block aspect-4/3',
            // Nepal's isn't a rectangle, and has its own edge.
            code !== 'np' && 'outline-[0.2rem] outline-ink outline-solid',
            className,
        )}
    />
);

export default Flag;
