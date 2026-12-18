'use client';
import { useCallback, useEffect, useState } from 'react';

import { useForm } from 'react-hook-form';
import { PiMagnifyingGlass, PiSpinnerGap, PiX } from 'react-icons/pi';
import { useDebounce } from 'use-debounce';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useGetSearchProducts } from '@/query/products';

import SearchResult from './SearchResult';

type SearchbarProps = {
  className?: string;
};

const recommendedSearches = [
  'Spinach',
  'Kale',
  'Tomato',
  'Avocado',
  'Carrot',
  'Apple',
];

const Searchbar = ({ className }: SearchbarProps) => {
  const [focus, setFocus] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  const { register, reset, handleSubmit } = useForm({
    defaultValues: {
      search: '',
    },
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (focus && !(event?.target as Element)?.closest('form')) {
        setFocus(false);
      }
    };

    if (focus) {
      window.addEventListener('click', handleClickOutside);
    }

    return () => {
      window.removeEventListener('click', handleClickOutside);
    };
  }, [focus]);

  const [debounceSearch] = useDebounce(searchValue, 500);

  const { data: products, isPending } = useGetSearchProducts(debounceSearch);

  const shouldShowSearchResult = focus && debounceSearch.length > 0;

  const handleClearSearch = useCallback(() => {
    reset({ search: '' });
    setSearchValue('');
  }, [reset]);

  return (
    <div className={cn('relative w-full', className)}>
      <form
        onChange={handleSubmit((data) => setSearchValue(data.search))}
        onClick={() => setFocus(true)}
      >
        <Input
          className="rounded-full bg-card pl-10 pr-10 border-border text-sm"
          placeholder="Search organic produce, pantry..."
          value={searchValue}
          autoComplete="off"
          {...register('search')}
        />
        {shouldShowSearchResult && !isPending ? (
          <Button
            size="icon"
            variant="ghost"
            type="button"
            aria-label="Clear search"
            onClick={handleClearSearch}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full text-muted-foreground hover:text-foreground"
          >
            <PiX className="h-4 w-4" aria-hidden="true" />
          </Button>
        ) : null}
        <PiMagnifyingGlass
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
          aria-hidden="true"
        />

        {shouldShowSearchResult && isPending ? (
          <PiSpinnerGap
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-primary animate-spin"
            aria-hidden="true"
          />
        ) : null}

        {shouldShowSearchResult ? (
          <SearchResult
            isFetchingProducts={isPending}
            products={products?.data}
          />
        ) : focus ? (
          <div className="absolute left-0 right-0 z-50 mt-2">
            <div className="rounded-xl border border-border bg-card p-4 shadow-editorial">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Popular Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {recommendedSearches.map((search) => (
                  <Button
                    key={search}
                    variant="outline"
                    size="sm"
                    type="button"
                    className="rounded-full gap-1.5"
                    onClick={() => setSearchValue(search)}
                  >
                    <PiMagnifyingGlass
                      className="h-3.5 w-3.5 text-muted-foreground"
                      aria-hidden="true"
                    />
                    {search}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </form>
    </div>
  );
};

export default Searchbar;
