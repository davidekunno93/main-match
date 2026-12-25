import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merges Tailwind classes; later ones win. */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
