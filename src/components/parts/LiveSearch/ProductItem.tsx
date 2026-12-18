import Image from 'next/image';

import { Link } from '@/components/parts/Link';
import RatingStats from '@/components/parts/RatingStats';
import formatCurrency from '@/lib/currencyFormat';
import { Product } from '@/repositories/products/types';

type ProductItemProps = {
  product: Product;
};

const ProductItem = ({ product }: ProductItemProps) => {
  const categorySlug = product.attributes.categories.data[0].attributes.slug;

  return (
    <Link
      href={`/shop/${categorySlug}/${product.attributes.slug}`}
      className="group flex items-center justify-between gap-3 rounded-lg p-2 transition-colors hover:bg-muted/60"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-surface-subtle p-1">
          <Image
            src={product.attributes.image.data[0].attributes.url}
            alt={product.attributes.name}
            width={48}
            height={48}
            className="h-full w-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground group-hover:text-primary transition-colors">
            {product.attributes.name}
          </p>
          <RatingStats
            rating={product.attributes.averageRating}
            isHalfStar={true}
          />
        </div>
      </div>
      <div className="hidden sm:flex shrink-0 flex-col items-end">
        {product.attributes.sellingPrice && (
          <span className="tabular-price text-sm font-semibold text-foreground">
            {formatCurrency(product.attributes.sellingPrice)}
          </span>
        )}

        <span
          className={`tabular-price text-xs ${
            product.attributes.sellingPrice
              ? 'line-through text-muted-foreground'
              : 'font-semibold text-sm text-foreground'
          }`}
        >
          {formatCurrency(product.attributes.mrp)}
        </span>
      </div>
    </Link>
  );
};

export default ProductItem;
