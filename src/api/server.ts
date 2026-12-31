import 'server-only';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import { apiUrl } from './address';
import { ApiError, createSend } from './client';
import { createApi } from './endpoints';
import type { Role, User } from './schemas';

const SESSION_COOKIE = 'foodcart_session';

/** For server components. Passes on the visitor's own session, so the back end decides what they may see. */
export const getApi = cache(async () => {
  const session = (await cookies()).get(SESSION_COOKIE);
  return createApi(
    createSend(`${apiUrl()}/api/v1`, session ? { cookie: `${SESSION_COOKIE}=${session.value}` } : {}),
  );
});

export const getVisitor = cache(async (): Promise<User | null> => {
  if (!(await cookies()).has(SESSION_COOKIE)) return null;
  try {
    return await (await getApi()).me();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});

/** Sends people away from pages that are not for them. The back end checks every call again. */
export async function requireRole(roles: readonly Role[], path: string): Promise<User> {
  const visitor = await getVisitor();
  if (!visitor) redirect(`/sign-in?next=${encodeURIComponent(path)}`);
  if (!roles.includes(visitor.role)) redirect('/no-access');
  return visitor;
}

/** Turns "this does not exist, or is not yours" into the 404 page. */
export async function orNotFound<T>(request: Promise<T>): Promise<T> {
  return request.catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
}
