'use server';

import { cookies, headers } from 'next/headers';
import { EASY, VIEW_COOKIE } from './view';

const YEAR_S = 365 * 24 * 60 * 60;

/** Remembers the choice in this browser. Next draws the page again afterwards. */
export async function setEasy(isOn: boolean): Promise<void> {
  const jar = await cookies();
  if (isOn !== true) {
    jar.delete(VIEW_COOKIE);
    return;
  }
  const isHttps = (await headers()).get('x-forwarded-proto') === 'https';
  jar.set(VIEW_COOKIE, EASY, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'lax',
    maxAge: YEAR_S,
    path: '/',
  });
}
