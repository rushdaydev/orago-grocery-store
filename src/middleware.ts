import { NextRequest, NextResponse } from 'next/server';

import { updateSession } from '@/lib/supabase/middleware';

const LOGIN_PATHS = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
];

const PRIVATE_PATH_PREFIXES = [
  '/account',
  '/checkout',
  '/wishlist',
  '/shopping-cart',
];

function redirectWithCookies(
  targetUrl: URL,
  sourceResponse: NextResponse
): NextResponse {
  const redirectResponse = NextResponse.redirect(targetUrl);
  sourceResponse.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });
  return redirectResponse;
}

const middleware = async (request: NextRequest) => {
  const { pathname } = request.nextUrl;
  const { response, user } = await updateSession(request);

  if (pathname === '/account') {
    if (!user) {
      return redirectWithCookies(new URL('/login', request.url), response);
    }
    return redirectWithCookies(
      new URL('/account/dashboard', request.url),
      response
    );
  }

  if (LOGIN_PATHS.some((path) => path === pathname)) {
    if (user) {
      return redirectWithCookies(
        new URL('/account/dashboard', request.url),
        response
      );
    }
    return response;
  }

  if (PRIVATE_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    if (!user) {
      return redirectWithCookies(new URL('/login', request.url), response);
    }
    return response;
  }

  return response;
};

export const config = {
  matcher: [
    '/((?!api|auth/callback|_next/static|_next/image|favicon.ico|.*\\..*).*)',
  ],
};

export default middleware;
