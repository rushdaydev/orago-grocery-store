import { PiSpinnerGap } from 'react-icons/pi';

import { cn } from '@/lib/utils';
import { Product } from '@/repositories/products/types';

import CardProduct from './CardProduct';

type ProductListProps = {
  productList: Product[] | undefined;
  isLoadingProduct?: boolean;
  columns?: 3 | 4;
};
const ProductList = ({
  productList,
  isLoadingProduct,
  columns = 4,
}: ProductListProps) => {
  if (isLoadingProduct || productList === undefined) {
    return (
      <div className="mt-5 flex min-h-[420px] w-full items-center justify-center">
        <PiSpinnerGap
          className="h-10 w-10 animate-spin text-primary"
          aria-hidden="true"
        />
      </div>
    );
  }

  if (productList?.length === 0) {
    return (
      <div className="mt-5 flex min-h-[360px] w-full flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center">
        <h2 className="font-serif text-2xl font-bold text-foreground">
          No organic products match your filters
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Try clearing a filter or browsing another aisle.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5">
      <div
        className={cn(
          'grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3',
          columns === 4 && 'xl:grid-cols-4'
        )}
      >
        {productList?.map((product) => (
          <CardProduct key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default ProductList;
