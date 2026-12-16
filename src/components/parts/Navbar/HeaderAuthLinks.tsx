'use client';

import { Link } from '@/components/parts/Link';
import { useAuth } from '@/context/useAuth';

const HeaderAuthLinks = () => {
  const { user, isLoading } = useAuth();

  if (isLoading || user) return null;

  return (
    <div className="text-sm text-gray-500 divide-x-2">
      <Link href="/login" className="pr-2 hover:text-primary">
        Login
      </Link>

      <Link href="/register" className="pl-2 hover:text-primary">
        Register
      </Link>
    </div>
  );
};

export default HeaderAuthLinks;
