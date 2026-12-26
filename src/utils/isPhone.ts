/** Phones and small tablets. A TV or laptop has a mouse, a remote, or a bigger screen. */
export const isPhone = () => window.matchMedia('(pointer: coarse) and (max-width: 1024px)').matches;
