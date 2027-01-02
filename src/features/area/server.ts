import 'server-only';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { getApi, getVisitor } from '@/api/server';
import { type Area, PLACE_COOKIE, placeOf, readPlace, storeFor } from './place';

/** A saved address wins over what this browser remembers. Without both, or without an answer, there is no area. */
export const getArea = cache(async (): Promise<Area | null> => {
  const visitor = await getVisitor();
  const saved = visitor?.address ? placeOf(visitor.address) : null;
  const to = saved ?? readPlace((await cookies()).get(PLACE_COOKIE)?.value);
  if (!to) return null;
  const api = await getApi();
  const nearest = await api.nearest(to).catch(() => null);
  if (!nearest) return null;
  const mayBeFar = !nearest.delivers && visitor?.role === 'restaurant';
  const prices = mayBeFar ? await api.prices().catch(() => null) : null;
  const farFromCents = prices && nearest.km <= prices.farKm ? prices.farFromCents : null;
  return { ...nearest, to, isSaved: saved !== null, farFromCents };
});

/** The store whose shelves count for this visitor. */
export async function getShelf(): Promise<{ id: string; name: string } | undefined> {
  return storeFor(await getArea());
}
