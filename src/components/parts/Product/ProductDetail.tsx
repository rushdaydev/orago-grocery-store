'use client';
import { useState } from 'react';

import Image from 'next/image';
import {
  PiHandbag,
  PiMinus,
  PiPlus,
  PiShareNetwork,
  PiStar,
  PiStarFill,
  PiStarHalfFill,
  PiTruck,
} from 'react-icons/pi';

import CartButton from '@/components/parts/CartButton';
import SaveProductButton from '@/components/parts/SaveProductButton';
import SocialMediaGroup from '@/components/parts/SocialMediaGroup';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import formatCurrency from '@/lib/currencyFormat';
import { cn } from '@/lib/utils';
import { Product } from '@/repositories/products/types';

type ProductItemDetailProps = {
  product: Product;
};

function renderRatingStars(rating: number) {
  const roundedRating = Math.round(rating * 2) / 2;

  return Array.from({ length: 5 }, (_, index) => {
    const starValue = index + 1;
    if (roundedRating >= starValue) {
      return (
        <PiStarFill
          key={starValue}
          className="h-4 w-4 text-accent"
          aria-hidden="true"
        />
      );
    }
    if (roundedRating >= starValue - 0.5) {
      return (
        <PiStarHalfFill
          key={starValue}
          className="h-4 w-4 text-accent"
          aria-hidden="true"
        />
      );
    }
    return (
      <PiStar
        key={starValue}
        className="h-4 w-4 text-accent/40"
        aria-hidden="true"
      />
    );
  });
}

const ProductDetail = ({ product }: ProductItemDetailProps) => {
  const images = product?.attributes.image.data ?? [];
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const unitPrice = product?.attributes.sellingPrice
    ? product.attributes.sellingPrice
    : product?.attributes.mrp;
  const hasDiscount =
    Boolean(product?.attributes.sellingPrice) &&
    product.attributes.sellingPrice < product.attributes.mrp;
  const discountPercentage = hasDiscount
    ? Math.round(
        ((product.attributes.mrp - product.attributes.sellingPrice) /
          product.attributes.mrp) *
          100
      )
    : 0;
  const rawActiveImageUrl =
    images[selectedImageIndex]?.attributes.url || images[0]?.attributes.url;
  const activeImageUrl =
    !rawActiveImageUrl || rawActiveImageUrl === '/logo.svg'
      ? '/images/banner-2.webp'
      : rawActiveImageUrl;
  const categoryName =
    product?.attributes.categories.data[0]?.attributes.name ?? 'Produce';
  const reviewCount = product?.attributes.ratings.data.length ?? 0;
  const averageRating = Number(product?.attributes.averageRating ?? 0);

  return (
    <div className="grid grid-cols-1 items-start gap-8 py-6 lg:grid-cols-12 lg:gap-10">
      <div className="flex flex-col gap-4 lg:col-span-7">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-surface-subtle">
          {hasDiscount && (
            <Badge variant="terracotta" className="absolute left-4 top-4 z-10">
              -{discountPercentage}%
            </Badge>
          )}
          <Image
            src={activeImageUrl}
            alt={product?.attributes.name || 'Product image'}
            width={840}
            height={630}
            quality={95}
            priority
            className="h-full w-full object-cover"
          />
        </div>

        {images.length > 0 && (
          <div
            className="grid grid-cols-4 gap-4"
            role="list"
            aria-label="Product gallery thumbnails"
          >
            {images.map((img, idx) => {
              const thumbUrl =
                img.attributes.url === '/logo.svg'
                  ? '/images/banner-2.webp'
                  : img.attributes.url;

              return (
                <button
                  key={img.id ?? idx}
                  type="button"
                  onClick={() => setSelectedImageIndex(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={cn(
                    'aspect-square w-full cursor-pointer overflow-hidden rounded-lg bg-surface-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    idx === selectedImageIndex
                      ? 'border-2 border-primary'
                      : 'border border-border hover:border-primary'
                  )}
                >
                  <Image
                    src={thumbUrl}
                    alt={`${product?.attributes.name} thumbnail ${idx + 1}`}
                    width={240}
                    height={240}
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6 lg:sticky lg:top-24 lg:col-span-5 lg:p-8">
        <div>
          <Badge variant="organic" className="inline-flex items-center gap-1.5">
            <span
              className="h-1.5 w-1.5 rounded-full bg-primary"
              aria-hidden="true"
            />
            {product?.attributes.type === 'Organic'
              ? 'CERTIFIED ORGANIC · IN STOCK'
              : 'FARM-DIRECT · IN STOCK'}
          </Badge>
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="font-serif text-3xl font-semibold leading-tight text-foreground lg:text-[40px] lg:leading-[46px]">
            {product?.attributes.name}
          </h1>
          <p className="tabular-price text-sm text-muted-foreground">
            {product?.attributes.itemQuantityType
              ? `${product.attributes.itemQuantityType} · SKU ORG-${product.id}`
              : `SKU ORG-${product.id}`}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5" aria-hidden="true">
            {renderRatingStars(averageRating)}
          </div>
          {averageRating > 0 && (
            <span className="tabular-price text-sm font-semibold text-foreground">
              {averageRating.toFixed(1)}
            </span>
          )}
          <a
            href="#product-tabs"
            className="tabular-price text-sm text-primary hover:underline"
          >
            {reviewCount > 0
              ? `(${reviewCount} verified ${
                  reviewCount === 1 ? 'review' : 'reviews'
                })`
              : '(No reviews yet)'}
          </a>
        </div>

        <div className="flex flex-wrap items-baseline gap-2.5 pt-1">
          <span className="tabular-price text-3xl font-semibold text-foreground">
            {formatCurrency(quantity * unitPrice)}
          </span>

          {hasDiscount && (
            <span className="tabular-price text-lg text-muted-foreground line-through">
              {formatCurrency(quantity * product.attributes.mrp)}
            </span>
          )}
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">
          {product?.attributes.description}
        </p>

        <div className="flex items-center gap-3">
          <div className="flex h-11 items-center gap-2 rounded-full border border-border bg-background px-2">
            <Button
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              size="icon"
              variant="ghost"
              className="h-8 w-8 rounded-full"
            >
              <PiMinus className="h-4 w-4" aria-hidden="true" />
            </Button>

            <span className="tabular-price min-w-[2ch] text-center text-sm font-semibold">
              {quantity}
            </span>

            <Button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQuantity((q) => q + 1)}
              size="icon"
              variant="ghost"
              className="h-8 w-8 rounded-full"
            >
              <PiPlus className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <CartButton
            quantity={quantity}
            product={product}
            className="h-11 flex-1"
          >
            <span className="inline-flex items-center justify-center gap-2">
              <PiHandbag className="h-5 w-5" aria-hidden="true" />
              Add to Cart
            </span>
          </CartButton>

          <SaveProductButton
            product={product}
            variant="outline"
            className="h-11 w-11 shrink-0"
          />
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface-subtle p-4 text-sm text-foreground">
          <PiTruck
            className="mt-0.5 h-5 w-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>
            Harvested daily from partner farms · Same-day Kemang &amp; South
            Jakarta courier
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <div className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Category: </span>
            <span>{categoryName}</span>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="soft"
                  size="icon"
                  aria-label="Share product"
                  className="h-9 w-9 rounded-full"
                >
                  <PiShareNetwork className="h-4 w-4" aria-hidden="true" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <p className="font-serif text-lg font-bold">
                  Share this harvest
                </p>
                <SocialMediaGroup />
              </DialogContent>
            </Dialog>
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            <span className="text-xs font-semibold text-foreground">
              Share:
            </span>
            <SocialMediaGroup />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
