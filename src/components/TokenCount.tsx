import token from '@/assets/tokens/small.svg';
import { cn } from '@/utils/cn';

type TokenCountProps = {
    count: number;
    /** Above this many, shows one token and a number instead of a row. */
    maxShown: number;
    /** Set the token size with a font size. */
    className?: string;
};

/** A player's victory tokens, as a row that can be counted at a glance. */
const TokenCount = ({ count, maxShown, className }: TokenCountProps) => {
    const shown = count > maxShown ? 1 : count;

    return (
        <span
            role="img"
            aria-label={`${count} victory ${count === 1 ? 'token' : 'tokens'}`}
            className={cn('flex h-[1em] items-center gap-[0.11em]', className)}
        >
            {Array.from({ length: shown }, (_, i) => (
                <img key={i} src={token} alt="" className="size-[1em]" />
            ))}
            {count > maxShown && <span className="text-[0.75em] leading-none font-bold">×{count}</span>}
        </span>
    );
};

export default TokenCount;
