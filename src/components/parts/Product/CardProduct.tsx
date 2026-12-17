'use client';
import Image from 'next/image';
import { PiEye, PiPlus, PiStarFill } from 'react-icons/pi';

import CartButton from '@/components/parts/CartButton';
import Dialog from '@/components/parts/Dialog/ProductDialog';
import { Link } from '@/components/parts/Link';
import SaveProductButton from '@/components/parts/SaveProductButton';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import formatCurrency from '@/lib/currencyFormat';
import { Product } from '@/repositories/products/types';

import ProductDetail from './ProductDetail';

type ProductItemProps = {
  product: Product;
};
const CardProduct = ({ product }: ProductItemProps) => {
  const category = product.attributes.categories.data[0]?.attributes;
  const categorySlug = category?.slug ?? 'all';
  const hasDiscount =
    Boolean(product.attributes.sellingPrice) &&
    product.attributes.sellingPrice < product.attributes.mrp;
  const discountPercentage = hasDiscount
    ? Math.round(
        ((product.attributes.mrp - product.attributes.sellingPrice) /
          product.attributes.mrp) *
          100
      )
    : 0;
  const reviewCount = product.attributes.ratings?.data?.length ?? 0;
  const ratingValue = Number(product.attributes.averageRating ?? 0);
  const unitLabel = product.attributes.itemQuantityType?.trim();
  const displayTitle =
    unitLabel &&
    !product.attributes.name.toLowerCase().includes(unitLabel.toLowerCase())
      ? `${product.attributes.name} (${unitLabel})`
      : product.attributes.name;

  return (
    <Card className="group flex h-full min-w-0 flex-col justify-between gap-4 overflow-hidden rounded-xl border border-border bg-card p-3 transition-all duration-200 hover:border-primary/40 hover:shadow-editorial sm:p-4">
      <CardContent className="p-0">
        <div className="relative mb-4 flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-surface-subtle">
          <Link
            href={`/shop/${categorySlug}/${product.attributes.slug}`}
            className="flex h-full w-full items-center justify-center"
          >
            <Image
              src={product.attributes.image.data[0].attributes.url}
              alt={product.attributes.name}
              width={400}
              height={400}
              quality={90}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </Link>

          <div className="absolute left-2.5 top-2.5">
            {hasDiscount ? (
              <Badge variant="terracotta">-{discountPercentage}%</Badge>
            ) : product.attributes.type === 'Organic' ? (
              <Badge variant="organic">Organic</Badge>
            ) : null}
          </div>

          <div className="absolute right-2.5 top-2.5 flex flex-col gap-2">
            <SaveProductButton
              product={product}
              variant="outline"
              className="h-11 w-11 border-border/80 bg-card/90 backdrop-blur-sm sm:h-9 sm:w-9"
            />

            <div className="hidden lg:flex lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200">
              <Dialog
                dialogTriggerIcon={
                  <PiEye
                    className="h-4 w-4 text-foreground"
                    aria-hidden="true"
                  />
                }
                buttonVariant="outline"
                dialogContent={<ProductDetail product={product} />}
              />
            </div>
          </div>
        </div>

        <div>
          {category?.name && (
            <p className="text-[11px] font-semibold uppercase leading-[16px] tracking-wider text-muted-foreground">
              {category.name}
            </p>
          )}

          <Link href={`/shop/${categorySlug}/${product.attributes.slug}`}>
            <h3 className="mt-1 line-clamp-2 text-[16px] font-semibold leading-[22px] text-foreground transition-colors group-hover:text-primary">
              {displayTitle}
            </h3>
          </Link>

          <div className="mt-2 flex items-center gap-1 text-[13px] leading-[19px]">
            <PiStarFill
              className="h-3.5 w-3.5 text-accent"
              aria-hidden="true"
            />
            <span className="tabular-price font-semibold text-foreground">
              {ratingValue.toFixed(1)}
            </span>
            <span className="tabular-price text-muted-foreground">
              ({reviewCount})
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex flex-col items-stretch gap-2 border-t border-border p-0 pt-2 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
        <div className="flex flex-col">
          {hasDiscount ? (
            <>
              <span className="tabular-price text-[16px] font-bold leading-[22px] text-foreground">
                {formatCurrency(product.attributes.sellingPrice)}
              </span>
              <span className="tabular-price text-[13px] leading-[19px] text-muted-foreground line-through">
                {formatCurrency(product.attributes.mrp)}
              </span>
            </>
          ) : (
            <span className="tabular-price text-[16px] font-bold leading-[22px] text-foreground">
              {formatCurrency(product.attributes.mrp)}
            </span>
          )}
        </div>

        <CartButton
          product={product}
          variant="default"
          size="sm"
          showStepperWhenInCart={true}
          className="min-h-[44px] w-full shrink-0 rounded-full px-3.5 font-semibold sm:min-h-0 sm:w-auto"
        >
          <span className="inline-flex items-center gap-1">
            <PiPlus className="h-3.5 w-3.5" aria-hidden="true" />
            Add
          </span>
        </CartButton>
      </CardFooter>
    </Card>
  );
};

export default CardProduct;
