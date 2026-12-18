import { FC } from 'react';

import { cn } from '@/lib/utils';

import { Link } from './Link';

type LogoCompanyProps = {
  background?: 'dark' | 'light';
  className?: string;
};

const LogoCompany: FC<LogoCompanyProps> = ({ background, className }) => {
  const isDark = background === 'dark';

  return (
    <Link href="/" className={cn('inline-flex items-center gap-2.5', className)}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={cn(
          'h-8 w-8 shrink-0',
          isDark ? 'text-primary-foreground' : 'text-primary'
        )}
      >
        <circle
          cx="18"
          cy="18"
          r="15.5"
          stroke="currentColor"
          strokeWidth="2.4"
        />
        <path
          d="M12.5 23.5C12.5 16.5 17 11.5 24 11.5C24 18.5 19.5 23.5 12.5 23.5Z"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12.5 23.5L19.5 16.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-serif text-xl font-bold tracking-tight',
            isDark ? 'text-primary-foreground' : 'text-foreground'
          )}
        >
          ORAGO
        </span>
        <span
          className={cn(
            'text-[9px] font-semibold uppercase tracking-[0.18em]',
            isDark ? 'text-footer-muted' : 'text-muted-foreground'
          )}
        >
          ORGANIC GROCER
        </span>
      </span>
    </Link>
  );
};

export default LogoCompany;
