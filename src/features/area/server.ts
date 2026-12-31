import 'server-only';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { getApi, getVisitor } from '@/api/server';
import { type Area, PLACE_COOKIE, placeOf, readPlace } from './place';

/** A saved address wins over what this browser remembers. Without both, or without an answer, there is no area. */
export const getArea = cache(async (): Promise<Area | null> => {
  const visitor = await getVisitor();
  const saved = visitor?.address ? placeOf(visitor.address) : null;
  const to = saved ?? readPlace((await cookies()).get(PLACE_COOKIE)?.value);
  if (!to) return null;
  const nearest = await (await getApi()).nearest(to).catch(() => null);
  return nearest && { ...nearest, to, isSaved: saved !== null };
});

/** The warehouse whose shelves count for this visitor. */
export async function getShelf(): Promise<{ id: string; name: string } | undefined> {
  const area = await getArea();
  return area?.delivers ? area.warehouse : undefined;
}
