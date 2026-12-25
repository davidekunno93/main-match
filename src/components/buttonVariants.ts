import { cva } from 'class-variance-authority';

/** Buttons are cut square with a lip below, and drop onto it when pressed. */
export const buttonVariants = cva(
    'flex w-full shrink-0 items-center justify-center px-4 text-center text-[1.375rem] leading-none font-bold disabled:bg-slab disabled:text-slab-text disabled:shadow-none',
    {
        variants: {
            variant: {
                /** One per screen. */
                primary:
                    'mb-1.5 min-h-16 bg-felt-lit text-white shadow-[0_6px_0_var(--color-felt-lip)] enabled:active:translate-y-1.5 enabled:active:bg-felt-press enabled:active:shadow-none',
                secondary: 'min-h-13 border-2 border-current text-xl enabled:active:translate-y-0.5',
                /** Can't be undone. */
                danger: 'mb-1.5 min-h-16 bg-ember text-white shadow-[0_6px_0_var(--color-ember-lip)] enabled:active:translate-y-1.5 enabled:active:shadow-none',
            },
        },
        defaultVariants: { variant: 'primary' },
    },
);
