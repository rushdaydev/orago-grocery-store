import { PiHeart, PiHouse, PiPackage, PiStorefront } from 'react-icons/pi';

import { Link } from '@/components/parts/Link';
import { bottombarLink } from '@/lib/constants/navigationLink';

import UserSidebar from './Sidebar/UserSidebar/UserSidebar';

const Bottombar = async () => {
  return (
    <nav
      aria-label="Mobile navigation"
      className="sticky bottom-0 z-50 flex w-full items-center justify-around border-t border-border bg-card/95 px-2 py-2 backdrop-blur-md lg:hidden"
    >
      {bottombarLink.map((link, index) => {
        let icon;

        switch (link.name) {
          case 'Home':
            icon = <PiHouse className="h-5 w-5" aria-hidden="true" />;
            break;
          case 'Shop':
            icon = <PiStorefront className="h-5 w-5" aria-hidden="true" />;
            break;
          case 'Wishlist':
            icon = <PiHeart className="h-5 w-5" aria-hidden="true" />;
            break;
          case 'Orders':
            icon = <PiPackage className="h-5 w-5" aria-hidden="true" />;
            break;
          default:
            break;
        }

        if (link.name === 'Account') {
          return <UserSidebar key={index} compactLabel="Account" />;
        }

        return (
          <Link
            key={index}
            href={link.href}
            className="flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            {icon}
            <span>{link.name}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default Bottombar;
