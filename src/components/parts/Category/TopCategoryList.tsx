import { PiArrowRight } from 'react-icons/pi';

import { Link } from '@/components/parts/Link';
import { getCategoryIcon } from '@/lib/categoryIcons';
import { Categories } from '@/repositories/categories/types';

type CategoryListProps = {
  categoryList: Categories[];
};
const CategoryList = ({ categoryList }: CategoryListProps) => {
  const topCategories = [...(categoryList ?? [])]
    .sort(
      (low, high) =>
        high.attributes.products.data.length -
        low.attributes.products.data.length
    )
    .slice(0, 6);

  return (
    <section className="container">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-foreground md:text-3xl">
            Shop by Category
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Curated organic aisles stocked fresh each morning.
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <span>View all aisles</span>
          <PiArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {topCategories.map((category) => {
          const Icon = getCategoryIcon(category.attributes.slug);
          const count = category.attributes.products.data.length;

          return (
            <Link
              key={category.id}
              href={`/shop/${category.attributes.slug}`}
              className="group flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface-subtle p-5 text-center transition-colors duration-200 hover:border-primary hover:bg-card hover:shadow-editorial"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft/70">
                <Icon
                  className="h-8 w-8 text-primary transition-transform duration-200 group-hover:scale-110"
                  aria-hidden="true"
                />
              </div>

              <div className="space-y-0.5">
                <h3 className="text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                  {category.attributes.name}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {count} {count === 1 ? 'item' : 'items'}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default CategoryList;
