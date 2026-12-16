import { NextResponse } from 'next/server';

import { createSupabaseServerClient } from '@/lib/supabase/server';

function sanitizeNextPath(rawNext: string | null): string {
  if (!rawNext) return '/account/dashboard';
  if (!rawNext.startsWith('/') || rawNext.startsWith('//')) {
    return '/account/dashboard';
  }
  return rawNext;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = sanitizeNextPath(searchParams.get('next'));

  if (!code) {
    return NextResponse.redirect(
      new URL('/login?error=auth_callback_failed', origin)
    );
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      new URL('/login?error=auth_callback_failed', origin)
    );
  }

  return NextResponse.redirect(new URL(next, origin));
}
