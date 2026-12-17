import { useCallback, useMemo } from 'react';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { PiX } from 'react-icons/pi';

import formatCurrency from '@/lib/currencyFormat';
import { removeSearchParams } from '@/lib/url';

const SORT_LABELS: Record<string, string> = {
  popular: 'Most Popular',
  desc: 'Newest',
  asc: 'Oldest',
  price_asc: 'Price: Low to High',
  price_desc: 'Price: High to Low',
};

function formatFilterChipLabel(key: string, value: string): string {
  switch (key) {
    case 'type':
      return value === 'Organic' ? 'Organic Only' : value;
    case 'rating':
      return `${value}★ & up`;
    case 'maxPrice': {
      const numeric = Number(value);
      return Number.isFinite(numeric)
        ? `Under ${formatCurrency(numeric)}`
        : `Max ${value}`;
    }
    case 'minPrice': {
      const numeric = Number(value);
      return Number.isFinite(numeric)
        ? `From ${formatCurrency(numeric)}`
        : `Min ${value}`;
    }
    case 'sort':
      return SORT_LABELS[value] ?? value;
    case 'limit':
      return `${value} per page`;
    default:
      return `${key}: ${value}`;
  }
}

const ActiveFilter = ({
  productCount: _productCount,
}: {
  productCount?: number;
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeEntries = useMemo(() => {
    const entries: Array<{ key: string; label: string }> = [];
    searchParams.forEach((value, key) => {
      if (key === 'page' || !value) return;
      entries.push({
        key,
        label: formatFilterChipLabel(key, value),
      });
    });
    return entries;
  }, [searchParams]);

  const handleRemoveFilter = useCallback(
    (key: string) => {
      const next = removeSearchParams(searchParams, [key, 'page']);
      const queryString = next.toString();
      router.push(queryString ? `${pathname}?${queryString}` : pathname);
    },
    [pathname, router, searchParams]
  );

  const handleClearAll = useCallback(() => {
    router.push(pathname);
  }, [pathname, router]);

  if (activeEntries.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {activeEntries.map((item) => (
        <button
          key={`${item.key}-${item.label}`}
          type="button"
          onClick={() => handleRemoveFilter(item.key)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary"
        >
          <span>{item.label}</span>
          <PiX className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
        </button>
      ))}

      <button
        type="button"
        onClick={handleClearAll}
        className="cursor-pointer px-2 py-1 text-xs font-semibold text-accent hover:underline"
      >
        Clear all
      </button>
    </div>
  );
};

export default ActiveFilter;
