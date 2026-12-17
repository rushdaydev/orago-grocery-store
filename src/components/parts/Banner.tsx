/* eslint-disable no-unused-vars */
'use client';
import { PiArrowRight } from 'react-icons/pi';

import { Link } from '@/components/parts/Link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import formatCurrency from '@/lib/currencyFormat';
import { cn } from '@/lib/utils';

type BannerProps = {
  title: string;
  campaign: string;
  description?: string;
  price?: number;
  cta: string;
  ctaLabel?: string;
  className?: string;
  imageurl?: string;
  campaignDuration?: number;
};

const Banner = ({
  title,
  campaign,
  description,
  price,
  cta,
  ctaLabel = 'Shop Now',
  className,
  imageurl,
  campaignDuration,
}: BannerProps) => {
  return (
    <div
      className={cn(
        'relative flex min-h-[300px] items-center overflow-hidden rounded-2xl bg-cover bg-center',
        className || imageurl
      )}
    >
      <div className="flex h-full w-full items-center bg-gradient-to-r from-[#161A17]/90 via-[#161A17]/70 to-[#161A17]/35 p-8 sm:p-10">
        <div className="flex max-w-md flex-col gap-3">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-soft">
            {title}
          </p>
          <h3 className="font-serif text-2xl font-bold leading-tight text-white sm:text-3xl">
            {campaign}
          </h3>

          {description && (
            <p className="text-sm leading-relaxed text-white/85">
              {description}
            </p>
          )}

          {price && (
            <div className="flex items-center gap-2 pt-1">
              <span className="text-xs font-medium text-white/80">
                Starting at
              </span>
              <Badge variant="terracotta" className="tabular-price">
                {formatCurrency(price)}
              </Badge>
            </div>
          )}

          {cta && (
            <div className="pt-2">
              <Link href={cta}>
                <Button className="w-fit rounded-full bg-background text-foreground hover:bg-surface-subtle gap-2 px-6">
                  {ctaLabel}
                  <PiArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Banner;
