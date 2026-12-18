import { FaFacebookF, FaInstagram } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type SocialMediaGroupProps = {
  variant?: 'light' | 'dark';
};

const SocialMediaGroup = ({ variant = 'light' }: SocialMediaGroupProps) => {
  const btnClass = cn(
    'rounded-full transition-colors duration-200',
    variant === 'dark'
      ? 'text-footer-muted hover:bg-white/10 hover:text-primary-foreground'
      : 'text-muted-foreground hover:bg-primary hover:text-primary-foreground'
  );

  return (
    <div className="flex items-center gap-1.5">
      <Button variant="ghost" size="icon" asChild className={btnClass}>
        <a
          href="https://facebook.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Orago on Facebook"
        >
          <FaFacebookF className="h-4 w-4" aria-hidden="true" />
        </a>
      </Button>
      <Button variant="ghost" size="icon" asChild className={btnClass}>
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Orago on Instagram"
        >
          <FaInstagram className="h-4 w-4" aria-hidden="true" />
        </a>
      </Button>
      <Button variant="ghost" size="icon" asChild className={btnClass}>
        <a
          href="https://twitter.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Orago on X"
        >
          <FaXTwitter className="h-4 w-4" aria-hidden="true" />
        </a>
      </Button>
    </div>
  );
};

export default SocialMediaGroup;
