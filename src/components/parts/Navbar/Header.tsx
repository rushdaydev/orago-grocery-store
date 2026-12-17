import { PiMapPinLight } from 'react-icons/pi';

import { Link } from '@/components/parts/Link';
import { createSupabaseServerClient } from '@/lib/supabase/server';

import MainNavigation, { UserAccountProps } from './MainNavigation';

const Header = async () => {
  const supabase = createSupabaseServerClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  let user: UserAccountProps | undefined;

  if (authUser) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', authUser.id)
      .maybeSingle();

    user = {
      id: authUser.id,
      name:
        profile?.full_name ||
        (typeof authUser.user_metadata?.full_name === 'string'
          ? authUser.user_metadata.full_name
          : '') ||
        authUser.email ||
        '',
      email: authUser.email ?? '',
    };
  }

  return (
    <>
      <div className="bg-primary text-primary-foreground">
        <div className="container flex flex-wrap items-center justify-between gap-2 py-2 text-xs">
          <div className="flex items-center gap-2">
            <PiMapPinLight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Same-day cold-chain delivery across Jakarta · Complimentary
              shipping over Rp 250.000
            </span>
            <span className="hidden xl:inline text-primary-foreground/75">
              · Kemang, South Jakarta
            </span>
          </div>

          {user ? (
            <Link
              href="/account/dashboard"
              className="hidden sm:inline-flex font-medium text-primary-foreground/90 hover:text-white hover:underline"
            >
              Hi, {user.name}
            </Link>
          ) : (
            <div className="hidden sm:flex items-center gap-2 divide-x divide-primary-foreground/30">
              <Link
                href="/login"
                className="font-medium hover:text-white hover:underline"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="pl-2 font-medium hover:text-white hover:underline"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md">
        <MainNavigation user={user} />
      </header>
    </>
  );
};

export default Header;
