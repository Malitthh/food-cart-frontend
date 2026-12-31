'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { toQuery } from '@/api/client';
import { textParam } from '@/lib/params';
import { FOUND_COOKIE, PEOPLE_LISTS } from './people-search';

const TEN_MINUTES_S = 10 * 60;

/**
 * Names and emails must not be in an address: it stays in the history of the browser and in every log on the way.
 * So the search travels in the body of a form, and waits in a cookie that only the server can read.
 */
export async function searchPeople(form: FormData): Promise<void> {
  const { list, q, ...keep } = Object.fromEntries(
    [...form].flatMap(([key, value]) =>
      typeof value === 'string' && !key.startsWith('$') ? [[key, value]] : [],
    ),
  );
  const path = PEOPLE_LISTS.find((entry) => entry === list);
  if (!path) redirect('/');
  const text = textParam(q);
  if (text)
    (await cookies()).set(FOUND_COOKIE, text, {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: TEN_MINUTES_S,
      path,
    });
  redirect(path + toQuery({ ...keep, found: text && 'yes' }));
}
