import { PiArrowRight } from 'react-icons/pi';

import { Link } from '@/components/parts/Link';
import { Product } from '@/repositories/products/types';

import CardProduct from './CardProduct';

type CarouselProductProps = {
  productList: Product[];
  title: string;
  subtitle?: string;
  type?: 'HomePage' | 'ProductPage';
};
const CarouselProduct = ({
  productList,
  title,
  subtitle,
  type = 'HomePage',
}: CarouselProductProps) => {
  if (productList?.length === 0 && type === 'HomePage') {
    return (
      <section className="container py-10">
        <div className="flex min-h-[240px] w-full items-center justify-center rounded-2xl border border-border bg-card">
          <p className="font-serif text-xl font-bold text-foreground">
            No products available yet
          </p>
        </div>
      </section>
    );
  } else if (productList?.length === 0 && type === 'ProductPage') return null;

  const viewAllHref = title.toLowerCase().includes('popular')
    ? '/shop?rating=4'
    : '/shop';

  return (
    <section className="container">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-foreground md:text-3xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>

        <Link
          href={type === 'ProductPage' ? '/shop' : viewAllHref}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <span>
            {type === 'ProductPage' ? 'Browse all produce' : 'Shop all harvest'}
          </span>
          <PiArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-6 lg:grid-cols-4">
        {productList?.slice(0, 4).map((product) => (
          <CardProduct key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default CarouselProduct;
