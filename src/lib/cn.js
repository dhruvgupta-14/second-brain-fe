import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Join class names; falsy values are dropped and later Tailwind classes win over earlier ones (e.g. `w-full` + `w-auto`). */
export const cn = (...classes) => twMerge(clsx(...classes));
