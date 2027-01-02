import type { Role } from '@/api/schemas';

export const VIEW_COOKIE = 'shop.view';
export const EASY = 'easy';

/** Only for people who shop for a home, also before they sign in. Work pages need all their columns. */
export const canBeEasy = (visitor: { role: Role } | null) => !visitor || visitor.role === 'customer';
