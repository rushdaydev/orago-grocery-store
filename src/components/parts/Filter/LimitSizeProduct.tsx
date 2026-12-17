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

const LimitSizeProduct = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const values = [12, 16, 20];
  const currentLimit = Number(searchParams.get('limit')) || 12;

  const handleLimitSize = useCallback(
    (limit: number) => {
      const newParamsRemoved = removeSearchParams(searchParams, [
        'limit',
        'page',
      ]);

      let newSearchParams = newParamsRemoved;

      if (limit > 0) {
        newSearchParams = combineSearchParams(newSearchParams, {
          limit,
        });
      }

      router.push(`?${newSearchParams}`);
    },
    [router, searchParams]
  );

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">Show:</span>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            type="button"
            className="h-9 rounded-full border-border bg-background px-3.5 text-xs font-medium text-foreground hover:border-primary hover:bg-background"
          >
            <span className="tabular-price">{currentLimit} per page</span>
            <PiCaretDown
              className="ml-2 h-3.5 w-3.5 text-muted-foreground"
              aria-hidden="true"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="rounded-xl border-border">
          {values.map((value) => (
            <DropdownMenuItem
              key={value}
              onClick={() => handleLimitSize(value)}
            >
              <span className="tabular-price">{value} per page</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default LimitSizeProduct;
