import cat from '@/assets/tokens/cat.svg';
import crow from '@/assets/tokens/crow.svg';
import fox from '@/assets/tokens/fox.svg';
import hare from '@/assets/tokens/hare.svg';
import moth from '@/assets/tokens/moth.svg';
import owl from '@/assets/tokens/owl.svg';
import ram from '@/assets/tokens/ram.svg';
import stag from '@/assets/tokens/stag.svg';
import unclaimed from '@/assets/tokens/unclaimed.svg';
import type { Player } from '@/room/types';
import { cn } from '@/utils/cn';
import './victory-token.css';

const TOKEN_ART: Record<Player['maskId'], string> = { cat, crow, fox, hare, moth, owl, ram, stag };

type VictoryTokenProps = {
    /** Whoever earned it. */
    maskId: Player['maskId'];
    /** Set the width here, at least 80px. Smaller tokens are for TokenCount. */
    className?: string;
};

/** Starts faceless, then turns over to show the winner's mask. */
const VictoryToken = ({ maskId, className }: VictoryTokenProps) => (
    <span aria-hidden className={cn('block aspect-[240/244] perspective-[70rem]', className)}>
        <span className="victory-token relative block size-full transform-3d">
            <img src={unclaimed} alt="" className="absolute inset-0 size-full backface-hidden" />
            <img src={TOKEN_ART[maskId]} alt="" className="absolute inset-0 size-full rotate-y-180 backface-hidden" />
        </span>
    </span>
);

export default VictoryToken;
