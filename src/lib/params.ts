import { CATEGORIES, type Category, SORTS, type Sort } from '@/api/schemas';

/** What Next.js hands to a page: anybody can type anything into an address. */
export type RawParams = Record<string, string | string[] | undefined>;

export const textParam = (value: RawParams[string], longest = 60) =>
  (Array.isArray(value) ? (value[0] ?? '') : (value ?? '')).trim().slice(0, longest);

export function oneOf<T extends string>(allowed: readonly T[], value: RawParams[string]): T | undefined {
  return allowed.find((entry) => entry === value);
}

export const idParam = (value: RawParams[string]) => /^[0-9a-f]{24}$/.exec(textParam(value))?.[0];

export function pageParam(value: RawParams[string]): number {
  const text = textParam(value);
  return /^[1-9]\d{0,4}$/.test(text) ? Number(text) : 1;
}

export type Filters = {
  q: string;
  category: Category | undefined;
  sort: Sort;
  inStock: boolean;
  page: number;
};

/** The whole state of the catalogue is in its address, so a link shows a friend the same list. */
export function readFilters(params: RawParams): Filters {
  return {
    q: textParam(params.q),
    category: oneOf(CATEGORIES, params.category),
    sort: oneOf(SORTS, params.sort) ?? 'popular',
    inStock: params.inStock === 'true',
    page: pageParam(params.page),
  };
}

/** Leaves the usual values out, and goes back to page 1 whenever something else changes. */
export function filtersToQuery(filters: Filters, change: Partial<Filters> = {}) {
  const next = { ...filters, page: 1, ...change };
  return {
    q: next.q,
    category: next.category,
    sort: next.sort === 'popular' ? undefined : next.sort,
    inStock: next.inStock,
    page: next.page === 1 ? undefined : next.page,
  };
}

const HERE = 'http://here.invalid';

/**
 * Where to go after signing in. Only a path of this shop, or a link could send people to a false copy.
 * The parser of the browser reads it, so tricks like "/\\evil" and "/..//evil" mean here what they mean there.
 */
export function safeNext(value: RawParams[string]): string | undefined {
  const text = textParam(value, 200);
  if (!text.startsWith('/') || !URL.canParse(text, HERE)) return undefined;
  const { origin, pathname, search } = new URL(text, HERE);
  return origin === HERE && !pathname.startsWith('//') ? pathname + search : undefined;
}

/** A day like "2026-01-31" from an address, or nothing when it is not a real day. */
export function dayParam(value: RawParams[string]): string | undefined {
  const text = textParam(value);
  const time = Date.parse(`${text}T00:00:00Z`);
  const isReal = !Number.isNaN(time) && new Date(time).toISOString().startsWith(text);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) && isReal ? text : undefined;
}
