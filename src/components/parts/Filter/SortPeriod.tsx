import { useCallback } from 'react';

import { useRouter, useSearchParams } from 'next/navigation';
import { PiCaretDown } from 'react-icons/pi';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { combineSearchParams, removeSearchParams } from '@/lib/url';

const SORT_OPTIONS = [
  { label: 'Most Popular', value: 'popular' },
  { label: 'Newest', value: 'desc' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
];

const SortPeriod = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const sortValue = searchParams.get('sort') || 'desc';
  const currentLabel =
    SORT_OPTIONS.find((option) => option.value === sortValue)?.label ??
    'Newest';

  const handleChangeSort = useCallback(
    (period: string) => {
      const newParamsRemoved = removeSearchParams(searchParams, ['sort', 'page']);
      const newSearchParams = combineSearchParams(newParamsRemoved, {
        sort: period,
      });

      router.push(`?${newSearchParams}`);
    },
    [router, searchParams]
  );

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">
        Sort by:
      </span>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            type="button"
            className="h-9 rounded-full border-border bg-background px-3.5 text-xs font-medium text-foreground hover:border-primary hover:bg-background"
          >
            <span>{currentLabel}</span>
            <PiCaretDown
              className="ml-2 h-3.5 w-3.5 text-muted-foreground"
              aria-hidden="true"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="rounded-xl border-border">
          {SORT_OPTIONS.map((option) => (
            <DropdownMenuItem
              key={option.value}
              onClick={() => handleChangeSort(option.value)}
            >
              {option.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default SortPeriod;
