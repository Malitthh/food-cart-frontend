import { type NextRequest, NextResponse } from 'next/server';
import { apiUrl } from './api/address';

/** The browser only talks to this origin. That keeps the session cookie httpOnly and first-party. */
export function proxy(request: NextRequest) {
  return NextResponse.rewrite(new URL(request.nextUrl.pathname + request.nextUrl.search, apiUrl()));
}

export const config = { matcher: '/api/v1/:path*' };
