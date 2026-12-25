/** The house mark: an empty seat, a card back. Coloured by the text colour. */
const Keyhole = ({ className }: { className?: string }) => (
    <svg aria-hidden viewBox="0 0 84 132" className={className}>
        <path fill="currentColor" d="M42 4 78 28 70 62 56 72 72 128H12L28 72 14 62 6 28Z" />
    </svg>
);

export default Keyhole;
