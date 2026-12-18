'use client';

import { Link } from '@/components/parts/Link';
import { useAuth } from '@/context/useAuth';

const HeaderAuthLinks = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;

  if (user) {
    return (
      <Link
        href="/account/dashboard"
        className="hidden font-medium text-primary-foreground/90 hover:text-white hover:underline sm:inline-flex"
      >
        Hi, {user.name}
      </Link>
    );
  }

  return (
    <div className="hidden items-center gap-2 divide-x divide-primary-foreground/30 sm:flex">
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
  );
};

export default HeaderAuthLinks;
