import { PiSpinnerGap } from 'react-icons/pi';

import { ScrollArea } from '@/components/ui/scroll-area';
import { Product } from '@/repositories/products/types';

import ProductItem from './ProductItem';

type SearchResultProps = {
  isFetchingProducts: boolean;
  products: Product[] | undefined;
};

const SearchResult = ({ products, isFetchingProducts }: SearchResultProps) => {
  return (
    <div className="absolute left-0 right-0 z-50 mt-2">
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-editorial">
        <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Products
          </span>
          <span className="text-xs font-medium text-muted-foreground">
            {products?.length || 0} items found
          </span>
        </div>
        <ScrollArea className="max-h-[350px] lg:max-h-[460px]">
          {isFetchingProducts ? (
            <div className="flex h-32 items-center justify-center">
              <PiSpinnerGap
                className="h-7 w-7 animate-spin text-primary"
                aria-hidden="true"
              />
            </div>
          ) : (
            <div className="flex flex-col gap-1.5 p-3">
              {!isFetchingProducts && products && products.length === 0 && (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No matching organic products found.
                </p>
              )}
              {products?.map((product) => (
                <ProductItem key={product.id} product={product} />
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
};

export default SearchResult;
