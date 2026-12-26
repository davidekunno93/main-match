const LockIcon = ({ className }: { className?: string }) => (
    <svg aria-hidden viewBox="0 0 24 24" className={className}>
        <path
            fill="currentColor"
            fillRule="evenodd"
            d="M6 10V7l3-5h6l3 5v3h3v12H3V10Zm3 0h6V8l-2-3h-2L9 8Zm2 4v4h2v-4Z"
        />
    </svg>
);

export default LockIcon;
