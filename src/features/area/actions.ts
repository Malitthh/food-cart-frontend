'use server';

import { cookies, headers } from 'next/headers';
import type { Destination } from '@/api/endpoints';
import { PLACE_COOKIE, placeChoice } from './place';

const YEAR_S = 365 * 24 * 60 * 60;

/** Remembers the suburb in this browser. Next draws the page again afterwards, with the stock of that area. */
export async function savePlace(choice: Destination): Promise<void> {
  const place = placeChoice.parse(choice);
  const isHttps = (await headers()).get('x-forwarded-proto') === 'https';
  (await cookies()).set(PLACE_COOKIE, JSON.stringify(place), {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'lax',
    maxAge: YEAR_S,
    path: '/',
  });
}
