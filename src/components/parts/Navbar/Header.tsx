import { PiMapPinLight, PiPhoneCallLight } from 'react-icons/pi';

import HeaderAuthLinks from './HeaderAuthLinks';
import MainNavigation from './MainNavigation';
import { NavigationDesktopMenu } from './NavigationDesktopMenu';

const Header = () => {
  return (
    <header className="flex flex-col sticky top-0 z-50 lg:static">
      <div className="hidden lg:block border-b-[1px]">
        <div className="container flex justify-between items-center py-3">
          <div className="flex items-center gap-2 text-gray-500">
            <PiMapPinLight className="w-5 h-5" />

            <span className="text-sm">
              Kemang, Jakarta Selatan, Indonesia 16113
            </span>
          </div>

          <HeaderAuthLinks />
        </div>
      </div>

      <MainNavigation />

      <div className="hidden lg:block bg-gray-800">
        <div className="flex container justify-between items-center">
          <NavigationDesktopMenu className="py-3 text-gray-400" />

          <div className="flex items-center gap-2 text-white">
            <PiPhoneCallLight className="w-7 h-7" />
            <span>+1 (123) 456-7890</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
