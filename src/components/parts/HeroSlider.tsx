'use client';

import Image from 'next/image';
import { PiArrowRight, PiSealCheck } from 'react-icons/pi';

import { Link } from '@/components/parts/Link';
import { Button } from '@/components/ui/button';
import { Slider } from '@/repositories/slider/types';

type SliderProps = {
  sliderList?: Slider[];
};

const HeroSlider = ({ sliderList }: SliderProps) => {
  const mainImg =
    sliderList?.[0]?.attributes.image.data.attributes.url ||
    '/images/banner.webp';
  const topRightImg =
    sliderList?.[1]?.attributes.image.data.attributes.url ||
    '/images/banner-2.webp';
  const bottomRightImg =
    sliderList?.[2]?.attributes.image.data.attributes.url ||
    '/images/highlight-promo.webp';

  return (
    <section className="border-b border-border/60 bg-background py-10 sm:py-14 lg:py-20">
      <div className="container grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col items-start gap-5 text-left lg:col-span-5">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
            SEASONAL HARVEST
          </p>

          <h1 className="font-serif text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem]">
            Organic harvests, picked at dawn.
          </h1>

          <p className="max-w-prose text-base leading-relaxed text-muted-foreground sm:text-lg">
            Direct from certified organic farms in Lembang, Cipanas &amp;
            Bedugul. Delivered cold-chain across Jakarta.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href="/shop">
              <Button size="lg" className="gap-2 rounded-full px-8">
                Shop Seasonal Harvest
                <PiArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link href="/shop/organic-vegetables">
              <Button variant="outline" size="lg" className="rounded-full px-7">
                Browse All Aisles
              </Button>
            </Link>
          </div>
        </div>

        <div className="relative lg:col-span-7">
          <div className="grid grid-cols-12 gap-3 sm:gap-4">
            <div className="col-span-8 aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface-subtle">
              <Image
                src={mainImg}
                alt="Fresh organic highland vegetables and seasonal harvest basket"
                width={800}
                height={600}
                priority
                loading="eager"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="col-span-4 flex flex-col gap-3 sm:gap-4">
              <div className="relative flex-1 overflow-hidden rounded-xl border border-border bg-surface-subtle">
                <Image
                  src={topRightImg}
                  alt="Hand-picked organic produce from West Java highlands"
                  width={400}
                  height={292}
                  priority
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="relative flex-1 overflow-hidden rounded-xl border border-border bg-surface-subtle">
                <Image
                  src={bottomRightImg}
                  alt="Artisanal dairy, pantry staples, and cold-pressed juices"
                  width={400}
                  height={292}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-xs font-semibold text-foreground shadow-editorial lg:absolute lg:-bottom-4 lg:left-6 lg:mt-0">
            <PiSealCheck
              className="h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>100% Certified Organic · Kemang, South Jakarta</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSlider;
