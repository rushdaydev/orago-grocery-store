import { PiMapPinLight } from 'react-icons/pi';

import HeaderAuthLinks from './HeaderAuthLinks';
import MainNavigation from './MainNavigation';

const Header = () => {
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

          <HeaderAuthLinks />
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md">
        <MainNavigation />
      </header>
    </>
  );
};

export default Header;
