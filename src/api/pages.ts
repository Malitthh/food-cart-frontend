import type { Page } from './schemas';

const LARGEST_PAGE = 48;

/** Reads every page of a list. Only for lists that one person can look through, such as today's orders. */
export async function allPages<T>(
  read: (query: { page: number; pageSize: number }) => Promise<Page<T>>,
): Promise<T[]> {
  const first = await read({ page: 1, pageSize: LARGEST_PAGE });
  const last = Math.ceil(first.total / LARGEST_PAGE);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, last - 1) }, (_, index) =>
      read({ page: index + 2, pageSize: LARGEST_PAGE }),
    ),
  );
  return [first, ...rest].flatMap((page) => page.data);
}
