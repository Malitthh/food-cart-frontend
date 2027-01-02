import 'server-only';
import { cookies, headers } from 'next/headers';
import { forbidden, notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import { apiUrl } from './address';
import { ApiError, createSend } from './client';
import { createApi } from './endpoints';
import type { Role, User } from './schemas';
import { SESSION_COOKIE } from './session';

/**
 * For server components. Passes on the visitor's own session, so the back end decides what they may see,
 * and their address, or the limit for one visitor would count all visitors together.
 */
export const getApi = cache(async () => {
  const session = (await cookies()).get(SESSION_COOKIE);
  const address = (await headers()).get('x-forwarded-for');
  return createApi(
    createSend(`${apiUrl()}/api/v1`, {
      ...(session && { cookie: `${SESSION_COOKIE}=${session.value}` }),
      ...(address && { 'x-forwarded-for': address }),
    }),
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

/** For the few pages that are open before an admin has said yes: the application, and the own account. */
export async function requireAccount(): Promise<User> {
  return (await getVisitor()) ?? redirect('/sign-in');
}

/**
 * For the layout of a part that is not for everybody: the wrong role gets a real 403, and nothing of the page is made.
 * Guests never come here, see proxy.ts. Only a session that ran out does. The back end checks every call again.
 */
export async function requireRole(roles: readonly Role[]): Promise<User> {
  const visitor = await requireAccount();
  if (!visitor.approved) redirect('/join');
  if (!roles.includes(visitor.role)) forbidden();
  return visitor;
}

/** Turns "this does not exist, or is not yours" into the 404 page. */
export async function orNotFound<T>(request: Promise<T>): Promise<T> {
  return request.catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
}
