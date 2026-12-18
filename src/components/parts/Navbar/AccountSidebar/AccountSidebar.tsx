'use client';
import {
  PiClockCounterClockwise,
  PiGearSix,
  PiHandbag,
  PiHeart,
  PiSignOut,
  PiSquaresFour,
} from 'react-icons/pi';

import { Link } from '@/components/parts/Link';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useSignOut } from '@/hooks/useSignOut';

export const navigationAccountLink = [
  {
    name: 'Dashboard',
    href: '/account/dashboard',
    icon: <PiSquaresFour className="h-5 w-5 shrink-0" aria-hidden="true" />,
  },
  {
    name: 'Order History',
    href: '/account/orders-history',
    icon: (
      <PiClockCounterClockwise
        className="h-5 w-5 shrink-0"
        aria-hidden="true"
      />
    ),
  },
  {
    name: 'Wishlist',
    href: '/wishlist',
    icon: <PiHeart className="h-5 w-5 shrink-0" aria-hidden="true" />,
  },
  {
    name: 'Shopping Cart',
    href: '/shopping-cart',
    icon: <PiHandbag className="h-5 w-5 shrink-0" aria-hidden="true" />,
  },
  {
    name: 'Settings',
    href: '/account/settings',
    icon: <PiGearSix className="h-5 w-5 shrink-0" aria-hidden="true" />,
  },
];

const AccountSidebar = () => {
  const handleSignOut = useSignOut();

  return (
    <aside className="w-full shrink-0 lg:w-[260px]">
      <Card className="w-full rounded-xl">
        <CardHeader className="hidden border-b border-border pb-4 lg:block">
          <h2 className="font-serif text-lg font-bold text-foreground">
            Account
          </h2>
        </CardHeader>
        <CardContent className="p-2 lg:p-3">
          <nav
            aria-label="Account navigation"
            className="flex flex-wrap justify-center gap-1 lg:flex-col"
          >
            {navigationAccountLink.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-primary-soft hover:text-primary"
              >
                {link.icon}
                <span>{link.name}</span>
              </Link>
            ))}
            <button
              type="button"
              onClick={handleSignOut}
              className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
            >
              <PiSignOut className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </nav>
        </CardContent>
      </Card>
    </aside>
  );
};

export default AccountSidebar;
