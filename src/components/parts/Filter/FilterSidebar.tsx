'use client';

import { useCallback, useEffect, useState } from 'react';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { PiCheck, PiFunnelX, PiStarFill } from 'react-icons/pi';

import { Link } from '@/components/parts/Link';
import { Button } from '@/components/ui/button';
import { combineSearchParams, removeSearchParams } from '@/lib/url';
import { cn } from '@/lib/utils';
import { useGetCategories } from '@/query/categories';

type FilterSidebarProps = {
  activeSlug?: string;
  onAfterSelect?: () => void;
};

const PRODUCT_TYPES = [
  { label: 'All', value: '' },
  { label: 'Certified Organic', value: 'Organic' },
  { label: 'Farm-Direct', value: 'Non-Organic' },
];

const RATING_OPTIONS = [
  { label: 'All Ratings', value: '' },
  { label: '4', suffix: '& up', value: '4' },
  { label: '3', suffix: '& up', value: '3' },
];

const MIN_PRICE_SLIDER = 0;
const MAX_PRICE_SLIDER = 200000;
const PRICE_STEP = 5000;

const FilterSidebar = ({ activeSlug, onAfterSelect }: FilterSidebarProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: categoryData } = useGetCategories();

  const currentType = searchParams.get('type') || '';
  const currentRating = searchParams.get('rating') || '';
  const currentMinPrice = searchParams.get('minPrice') || '';
  const currentMaxPrice = searchParams.get('maxPrice') || '';

  const [selectedType, setSelectedType] = useState(currentType);
  const [selectedRating, setSelectedRating] = useState(currentRating);
  const [minPrice, setMinPrice] = useState(currentMinPrice);
  const [maxPrice, setMaxPrice] = useState(currentMaxPrice);

  useEffect(() => {
    setSelectedType(currentType);
    setSelectedRating(currentRating);
    setMinPrice(currentMinPrice);
    setMaxPrice(currentMaxPrice);
  }, [currentType, currentRating, currentMinPrice, currentMaxPrice]);

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const keysToRemove = ['page', ...Object.keys(updates)];
      let next = removeSearchParams(searchParams, keysToRemove);

      const additions: Record<string, string | number> = {};
      Object.entries(updates).forEach(([key, val]) => {
        if (val) {
          additions[key] = val;
        }
      });

      if (Object.keys(additions).length > 0) {
        next = combineSearchParams(next, additions);
      }

      const queryString = next.toString();
      router.push(queryString ? `${pathname}?${queryString}` : pathname);
      onAfterSelect?.();
    },
    [onAfterSelect, pathname, router, searchParams],
  );

  const handleApplyFilters = () => {
    updateParams({
      type: selectedType || undefined,
      rating: selectedRating || undefined,
      minPrice: minPrice.trim() || undefined,
      maxPrice: maxPrice.trim() || undefined,
    });
  };

  const handleResetAll = () => {
    setSelectedType('');
    setSelectedRating('');
    setMinPrice('');
    setMaxPrice('');
    router.push('/shop');
    onAfterSelect?.();
  };

  const categories = categoryData?.data ?? [];
  const totalProductCount = categories.reduce(
    (sum, cat) => sum + cat.attributes.products.data.length,
    0,
  );
  const hasAnyFilter = Boolean(
    activeSlug ||
    currentType ||
    currentRating ||
    currentMinPrice ||
    currentMaxPrice,
  );
  const parsedMax = Number(maxPrice);
  const maxSliderValue =
    Number.isFinite(parsedMax) && maxPrice !== ''
      ? Math.max(
          Math.min(MAX_PRICE_SLIDER, parsedMax),
          MIN_PRICE_SLIDER + PRICE_STEP,
        )
      : MAX_PRICE_SLIDER;

  const parsedMin = Number(minPrice);
  const minSliderValue =
    Number.isFinite(parsedMin) && minPrice !== ''
      ? Math.min(
          Math.max(MIN_PRICE_SLIDER, parsedMin),
          maxSliderValue - PRICE_STEP,
        )
      : MIN_PRICE_SLIDER;

  const minPercent = (minSliderValue / MAX_PRICE_SLIDER) * 100;
  const maxPercent = (maxSliderValue / MAX_PRICE_SLIDER) * 100;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2.5">
        <h2 className="text-base font-semibold leading-[22px] text-foreground">
          Category
        </h2>
        <ul className="flex flex-col gap-2">
          <li>
            <Link
              href="/shop"
              onClick={onAfterSelect}
              className="group flex items-center justify-between gap-2 text-[13px] leading-[19px]"
            >
              <span className="flex items-center gap-2.5">
                <span
                  className={cn(
                    'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors',
                    !activeSlug
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card group-hover:border-primary',
                  )}
                >
                  {!activeSlug && (
                    <PiCheck className="h-3 w-3" aria-hidden="true" />
                  )}
                </span>
                <span
                  className={cn(
                    'transition-colors group-hover:text-primary',
                    !activeSlug
                      ? 'font-medium text-foreground'
                      : 'text-foreground/90',
                  )}
                >
                  All Produce
                </span>
              </span>
              <span className="tabular-price text-[13px] text-muted-foreground">
                {totalProductCount}
              </span>
            </Link>
          </li>

          {categories.map((cat) => {
            const isSelected = activeSlug === cat.attributes.slug;
            const count = cat.attributes.products.data.length;

            return (
              <li key={cat.id}>
                <Link
                  href={`/shop/${cat.attributes.slug}`}
                  onClick={onAfterSelect}
                  className="group flex items-center justify-between gap-2 text-[13px] leading-[19px]"
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors',
                        isSelected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-card group-hover:border-primary',
                      )}
                    >
                      {isSelected && (
                        <PiCheck className="h-3 w-3" aria-hidden="true" />
                      )}
                    </span>
                    <span
                      className={cn(
                        'transition-colors group-hover:text-primary',
                        isSelected
                          ? 'font-medium text-foreground'
                          : 'text-foreground/90',
                      )}
                    >
                      {cat.attributes.name}
                    </span>
                  </span>
                  <span className="tabular-price text-[13px] text-muted-foreground">
                    {count}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="border-t border-border" />

      <div className="flex flex-col gap-2.5">
        <h2 className="text-base font-semibold leading-[22px] text-foreground">
          Price Range
        </h2>
        <div className="relative flex h-6 items-center">
          <div className="h-1.5 w-full rounded-full bg-border" />
          <div
            className="absolute h-1.5 rounded-full bg-primary"
            style={{
              left: `${minPercent}%`,
              right: `${100 - maxPercent}%`,
            }}
          />
          <input
            type="range"
            min={MIN_PRICE_SLIDER}
            max={MAX_PRICE_SLIDER}
            step={PRICE_STEP}
            value={minSliderValue}
            onChange={(e) => {
              const nextMin = Math.min(
                Number(e.target.value),
                maxSliderValue - PRICE_STEP,
              );
              setMinPrice(String(nextMin));
            }}
            aria-label="Minimum price in IDR"
            className={cn(
              'dual-range-input absolute inset-0 w-full',
              minSliderValue > MAX_PRICE_SLIDER - 25000 ? 'z-20' : 'z-10',
            )}
          />
          <input
            type="range"
            min={MIN_PRICE_SLIDER}
            max={MAX_PRICE_SLIDER}
            step={PRICE_STEP}
            value={maxSliderValue}
            onChange={(e) => {
              const nextMax = Math.max(
                Number(e.target.value),
                minSliderValue + PRICE_STEP,
              );
              setMaxPrice(String(nextMax));
            }}
            aria-label="Maximum price in IDR"
            className="dual-range-input absolute inset-0 z-10 w-full"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="filter-min-price"
              className="mb-1 block text-[11px] font-bold tracking-[0.03em] text-muted-foreground"
            >
              Min (IDR)
            </label>
            <div className="flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1.5 focus-within:border-primary">
              <span className="text-[13px] text-muted-foreground">Rp</span>
              <input
                id="filter-min-price"
                type="number"
                min={0}
                placeholder="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="tabular-price w-full min-w-0 border-0 bg-transparent p-0 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="filter-max-price"
              className="mb-1 block text-[11px] font-bold tracking-[0.03em] text-muted-foreground"
            >
              Max (IDR)
            </label>
            <div className="flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1.5 focus-within:border-primary">
              <span className="text-[13px] text-muted-foreground">Rp</span>
              <input
                id="filter-max-price"
                type="number"
                min={0}
                placeholder="200000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="tabular-price w-full min-w-0 border-0 bg-transparent p-0 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border" />

      <div className="flex flex-col gap-2.5">
        <h2 className="text-base font-semibold leading-[22px] text-foreground">
          Product Type
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {PRODUCT_TYPES.map((option) => {
            const isActive = selectedType === option.value;
            return (
              <button
                key={option.label}
                type="button"
                onClick={() => {
                  setSelectedType(option.value);
                  updateParams({ type: option.value || undefined });
                }}
                className={cn(
                  'cursor-pointer rounded-full border px-3 py-1.5 text-[13px] font-medium leading-[18px] transition-colors',
                  isActive
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-foreground hover:border-primary',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-border" />

      <div className="flex flex-col gap-2.5">
        <h2 className="text-base font-semibold leading-[22px] text-foreground">
          Minimum Rating
        </h2>
        <div className="flex flex-col gap-2">
          {RATING_OPTIONS.map((option) => {
            const isChecked = selectedRating === option.value;
            return (
              <label
                key={option.label}
                className="flex cursor-pointer items-center gap-2.5 text-[13px] leading-[19px] text-foreground"
              >
                <input
                  type="radio"
                  name="rating-filter"
                  checked={isChecked}
                  onChange={() => {
                    setSelectedRating(option.value);
                    updateParams({ rating: option.value || undefined });
                  }}
                  className="h-4 w-4 cursor-pointer accent-primary"
                />
                <span className="flex items-center gap-1">
                  <span>{option.label}</span>
                  {option.value && (
                    <>
                      <PiStarFill
                        className="h-3.5 w-3.5 text-accent"
                        aria-hidden="true"
                      />
                      <span>{option.suffix}</span>
                    </>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <Button
          type="button"
          onClick={handleApplyFilters}
          className="w-full rounded-full bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-hard-primary"
        >
          Apply Filters
        </Button>

        {hasAnyFilter && (
          <button
            type="button"
            onClick={handleResetAll}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
          >
            <PiFunnelX className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset all filters</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default FilterSidebar;
