import type { OwnPhoto } from '@/api/schemas';

/** The list with one row in another place. */
export function moved<T>(rows: T[], from: number, to: number): T[] {
  const row = rows[from];
  if (row === undefined || to < 0 || to >= rows.length || from === to) return rows;
  const others = rows.toSpliced(from, 1);
  return others.toSpliced(to, 0, row);
}

/** Customers see the first photo that Buttercup has accepted. It may stand behind one that still waits. */
export const coverOf = (photos: OwnPhoto[]) => photos.find(({ status }) => status === 'approved')?.id;
