'use client';

import Searchbar from '@/components/parts/LiveSearch/Searchbar';
import LogoCompany from '@/components/parts/LogoCompany';
import ShoppingCartSidebar from '@/components/parts/ShoppingCart/ShoppingCartSidebar';
import WishlistSidebar from '@/components/parts/Wishlist/WishlistSidebar';

import { NavigationDesktopMenu } from './NavigationDesktopMenu';
import MobileSidebar from './Sidebar/MobileSidebar/MobileSidebar';
import UserSidebar from './Sidebar/UserSidebar/UserSidebar';

export type UserAccountProps = {
  id: string;
  name: string;
  email: string;
};

const MainNavigation = ({ user }: { user: UserAccountProps | undefined }) => {
  return (
    <div className="container w-full">
      <div className="flex items-center justify-between gap-2 py-2.5 sm:py-3.5 lg:gap-6">
        <div className="flex items-center gap-2 lg:gap-6">
          <MobileSidebar />

          <LogoCompany className="hidden sm:inline-flex" />

          <NavigationDesktopMenu className="hidden lg:flex" />
        </div>

        <LogoCompany className="sm:hidden" />

        <div className="hidden flex-1 max-w-md sm:block lg:max-w-lg">
          <Searchbar />
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <WishlistSidebar userId={user?.id} />

          <UserSidebar className="hidden lg:inline-flex" />

          <ShoppingCartSidebar userId={user?.id} />
        </div>
      </div>

      <div className="pb-3 sm:hidden">
        <Searchbar />
      </div>
    </div>
  );
};

export default MainNavigation;
