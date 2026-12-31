import { type NextRequest, NextResponse } from 'next/server';
import { apiUrl } from './api/address';
import { NONCE_HEADER, SESSION_COOKIE } from './api/session';
import { contentPolicy } from './lib/content-policy';

const API = '/api/v1/';
const NEEDS_ACCOUNT = /^\/(checkout|orders|favourites|account|business|admin|office|farm|drive)(\/|$)/;

function signInFirst(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const signIn = new URL('/sign-in', request.url);
  signIn.searchParams.set('next', pathname + search);
  return NextResponse.redirect(signIn);
}

/** Every page gets a new word for its own scripts. Next.js reads it from the policy, our layout from the header. */
function pageWithPolicy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const policy = contentPolicy(nonce, process.env.NODE_ENV === 'development');
  const headers = new Headers(request.headers);
  headers.set(NONCE_HEADER, nonce);
  headers.set('content-security-policy', policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set('content-security-policy', policy);
  return response;
}

/**
 * The browser only talks to this origin. That keeps the session cookie httpOnly and first-party.
 * A guest who opens a page of an account signs in first and comes back to it afterwards.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith(API)) return NextResponse.rewrite(new URL(pathname + search, apiUrl()));
  if (NEEDS_ACCOUNT.test(pathname) && !request.cookies.has(SESSION_COOKIE)) return signInFirst(request);
  return pageWithPolicy(request);
}

/** All but the files that are the same for everybody. */
export const config = { matcher: ['/((?!_next/|pictures/|icon|apple-icon|manifest).*)'] };
