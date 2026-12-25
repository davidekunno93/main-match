import cat from '@/assets/masks/cat.svg';
import crow from '@/assets/masks/crow.svg';
import fox from '@/assets/masks/fox.svg';
import hare from '@/assets/masks/hare.svg';
import moth from '@/assets/masks/moth.svg';
import owl from '@/assets/masks/owl.svg';
import ram from '@/assets/masks/ram.svg';
import stag from '@/assets/masks/stag.svg';
import { getMask, type MaskId } from '@/room/masks';

const MASK_ART: Record<MaskId, string> = { cat, crow, fox, hare, moth, owl, ram, stag };

type PlayerMaskProps = {
    maskId: MaskId;
    /** Set the size here. */
    className?: string;
    /** For masks beside their player's name, which already says who it is. */
    isDecorative?: boolean;
};

const PlayerMask = ({ maskId, className, isDecorative = false }: PlayerMaskProps) => (
    <img
        src={MASK_ART[maskId]}
        alt={isDecorative ? '' : `${getMask(maskId).name} mask`}
        draggable={false}
        className={className}
    />
);

export default PlayerMask;
