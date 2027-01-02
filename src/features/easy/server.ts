import 'server-only';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { getVisitor } from '@/api/server';
import { canBeEasy, EASY, VIEW_COOKIE } from './view';

/** Whether this browser shows the large and simple pages. */
export const isEasy = cache(async (): Promise<boolean> => {
  if ((await cookies()).get(VIEW_COOKIE)?.value !== EASY) return false;
  return canBeEasy(await getVisitor());
});
