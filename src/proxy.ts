import { type NextRequest, NextResponse } from 'next/server';
import { apiUrl } from './api/address';
import { SESSION_COOKIE } from './api/session';

const API = '/api/v1/';

/**
 * The browser only talks to this origin. That keeps the session cookie httpOnly and first-party.
 * All other addresses below need an account, so a guest goes to the sign-in page and comes back afterwards.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith(API)) return NextResponse.rewrite(new URL(pathname + search, apiUrl()));
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  const signIn = new URL('/sign-in', request.url);
  signIn.searchParams.set('next', pathname + search);
  return NextResponse.redirect(signIn);
}

export const config = {
  matcher: [
    '/api/v1/:path*',
    '/(checkout|orders|favourites|account|business|admin|office|farm|drive)',
    '/(checkout|orders|favourites|account|business|admin|office|farm|drive)/:path*',
  ],
};
