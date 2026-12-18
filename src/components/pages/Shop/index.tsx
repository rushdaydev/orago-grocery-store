/* eslint-disable react-hooks/exhaustive-deps */
'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';

import dynamic from 'next/dynamic';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { PiSlidersHorizontal } from 'react-icons/pi';

const ActiveFilter = dynamic(
  () => import('@/components/parts/Filter/ActiveFilter')
);
const FilterSidebar = dynamic(
  () => import('@/components/parts/Filter/FilterSidebar')
);
const LimitSizeProduct = dynamic(
  () => import('@/components/parts/Filter/LimitSizeProduct')
);
const SortPeriod = dynamic(
  () => import('@/components/parts/Filter/SortPeriod')
);
const Pagination = dynamic(() => import('@/components/parts/Pagination'));
import ProductList from '@/components/parts/Product/ProductList';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ProductsProvider, useProducts } from '@/context/useProducts';
import { combineSearchParams, removeSearchParams } from '@/lib/url';

type ProductsCategoryProps = {
  slug?: string;
};

function formatCategoryTitle(slug?: string): string {
  if (!slug) return 'Fresh Organic Produce';
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

const ShopContent = ({ slug }: ProductsCategoryProps) => {
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const { products, isLoading, setFilter, page, pageCount } = useProducts();

  const searchParams = useSearchParams();
  const path = usePathname();
  const router = useRouter();

  const defaultFilter = useMemo(() => {
    const typeParam = searchParams.get('type') || undefined;
    const minPriceParam = searchParams.get('minPrice');
    const maxPriceParam = searchParams.get('maxPrice');
    const minPrice = minPriceParam ? Number(minPriceParam) : undefined;
    const maxPrice = maxPriceParam ? Number(maxPriceParam) : undefined;

    return {
      pagination: {
        page: Number(searchParams.get('page')) || 1,
        pageSize: Number(searchParams.get('limit')) || 12,
      },
      sort: {
        updatedAt: searchParams.get('sort') || 'desc',
      },
      filters: {
        averageRating: {
          $gte: Number(searchParams.get('rating')) || 0,
        },
        ...(typeParam ? { type: { $eq: typeParam } } : {}),
        ...(typeof minPrice === 'number' && !Number.isNaN(minPrice)
          ? {
              sellingPrice: {
                $gte: minPrice,
                ...(typeof maxPrice === 'number' && !Number.isNaN(maxPrice)
                  ? { $lte: maxPrice }
                  : {}),
              },
            }
          : typeof maxPrice === 'number' && !Number.isNaN(maxPrice)
            ? { sellingPrice: { $lte: maxPrice } }
            : {}),
      },
    };
  }, [searchParams]);

  useEffect(() => {
    if (slug) {
      setFilter({
        ...defaultFilter,
        filters: {
          ...defaultFilter.filters,
          categories: {
            slug: {
              $eq: slug,
            },
          },
        },
      });
    } else {
      setFilter({
        ...defaultFilter,
        filters: {
          ...defaultFilter.filters,
        },
      });
    }
  }, [slug, searchParams]);

  const handleChangePage = useCallback(
    (page: number) => {
      const newRemovedSearchParams = removeSearchParams(searchParams, ['page']);
      const newSearchParams = combineSearchParams(newRemovedSearchParams, {
        page,
      });

      router.push(`${path}?${newSearchParams}`);
    },
    [path, searchParams]
  );

  return (
    <section className="container pt-2 pb-10 lg:pt-3 lg:pb-14">
      <div className="mb-6 flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground lg:text-4xl">
            {formatCategoryTitle(slug)}
          </h1>
          <p className="tabular-price mt-1 text-sm text-muted-foreground">
            Showing {products?.length ?? 0} curated items
          </p>
        </div>

        <ActiveFilter productCount={products?.length} />
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[260px_1fr]">
        <aside
          aria-label="Product filters"
          className="hidden rounded-xl border border-border bg-card p-6 lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:overscroll-contain [scrollbar-width:thin]"
        >
          <FilterSidebar activeSlug={slug} />
        </aside>

        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 sm:px-5">
            <div className="flex flex-wrap items-center gap-3">
              <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 gap-2 rounded-full lg:hidden"
                  >
                    <PiSlidersHorizontal
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                    Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[300px] overflow-y-auto">
                  <SheetHeader className="mb-6 text-left">
                    <SheetTitle className="font-serif text-xl font-bold">
                      Filter Produce
                    </SheetTitle>
                  </SheetHeader>
                  <FilterSidebar
                    activeSlug={slug}
                    onAfterSelect={() => setMobileFilterOpen(false)}
                  />
                </SheetContent>
              </Sheet>

              <SortPeriod />
            </div>

            <LimitSizeProduct />
          </div>

          <ProductList
            productList={products}
            isLoadingProduct={isLoading}
            columns={3}
          />
          <Pagination
            page={page}
            pageCount={pageCount}
            changePage={handleChangePage}
            className="pt-6"
          />
        </div>
      </div>
    </section>
  );
};

const Shop = ({ slug }: ProductsCategoryProps) => {
  return (
    <ProductsProvider>
      <ShopContent slug={slug} />
    </ProductsProvider>
  );
};

export default Shop;
