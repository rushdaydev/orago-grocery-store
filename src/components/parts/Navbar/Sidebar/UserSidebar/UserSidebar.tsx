'use client';
import { useCallback } from 'react';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { PiSignOut, PiUser } from 'react-icons/pi';

import { Link } from '@/components/parts/Link';
import UserAvatar from '@/components/parts/UserAvatar';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useAuth } from '@/context/useAuth';
import { cn } from '@/lib/utils';

import AuthForm from './AuthForm';
import UserMenu from './UserMenu';

type UserMenuSideBarProps = {
  className?: string;
  compactLabel?: string;
};

const UserSidebar = ({ className, compactLabel }: UserMenuSideBarProps) => {
  const { user, signOut } = useAuth();

  const router = useRouter();

  const queryClient = useQueryClient();

  const handleSignOut = useCallback(async () => {
    await signOut();

    router.refresh();

    queryClient.removeQueries({ queryKey: ['cart-items'] });
    queryClient.removeQueries({
      queryKey: ['saved-product'],
    });
  }, [signOut, router, queryClient]);

  return (
    <Sheet>
      <SheetTrigger asChild className={cn(className)}>
        {compactLabel ? (
          <button
            type="button"
            className="flex min-h-[44px] min-w-[56px] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <PiUser className="h-5 w-5" aria-hidden="true" />
            <span>{compactLabel}</span>
          </button>
        ) : (
          <Button
            variant="ghost"
            aria-label="Account menu"
            className="h-10 w-10 hover:bg-transparent"
            size="icon"
          >
            {user ? (
              <UserAvatar
                userName={user.name}
                image={user.picture}
                className="h-9 w-9"
              />
            ) : (
              <PiUser className="h-6 w-6 text-foreground" aria-hidden="true" />
            )}
          </Button>
        )}
      </SheetTrigger>
      <SheetContent className="flex flex-col justify-between">
        <div className="flex flex-col gap-5">
          <SheetHeader className="flex justify-center items-center">
            <PiUser className="h-8 w-8 text-primary" aria-hidden="true" />
            <SheetTitle className="uppercase font-normal text-hover cursor-pointer">
              <Link href="/account">My Account</Link>
            </SheetTitle>
          </SheetHeader>

          {!user && <AuthForm />}

          <UserMenu />
        </div>

        {user && (
          <div className="flex justify-center">
            <Button
              onClick={handleSignOut}
              className="w-full rounded-full"
              variant="destructive"
            >
              <PiSignOut className="mr-2 h-4 w-4" aria-hidden="true" />
              Logout
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default UserSidebar;
