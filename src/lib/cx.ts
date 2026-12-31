/** Joins class names and skips the ones that are switched off. */
export const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');
