'use client';
import Image from 'next/image';
import { PiHandbag, PiHeart } from 'react-icons/pi';

import CartButton from '@/components/parts/CartButton';
import { Link } from '@/components/parts/Link';
import RatingStats from '@/components/parts/RatingStats';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAuth } from '@/context/useAuth';
import formatCurrency from '@/lib/currencyFormat';
import { useGetSavedProduct } from '@/query/save';

import RemoveWishlistButton from './RemoveWishlistButton';

const WishlistTable = () => {
  const { user } = useAuth();

  const userId = user?.id;

  const { data: savedProducts, isLoading } = useGetSavedProduct(userId);

  if (!isLoading && savedProducts && savedProducts.saves.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card px-6 py-14 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
          <PiHeart className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h2 className="font-serif text-xl font-bold text-foreground">
            Your wishlist is empty
          </h2>
          <p className="text-sm text-muted-foreground">
            Save your favorite organic produce to find them easily later.
          </p>
        </div>
        <Button asChild className="rounded-full">
          <Link href="/shop">Browse Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="uppercase">Product</TableHead>
            <TableHead className="uppercase">Price</TableHead>
            <TableHead className="uppercase">Rating</TableHead>
            <TableHead>
              <span className="sr-only">Action</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {savedProducts?.saves.map((item) => {
            const categorySlug = item.product.categories?.[0]?.slug;
            const productHref = categorySlug
              ? `/shop/${categorySlug}/${item.product.slug}`
              : '/shop';
            const imageUrl =
              item.product.image?.[0]?.url ?? '/images/banner-2.webp';

            return (
              <TableRow key={item.id}>
                <TableCell>
                  <Link href={productHref} className="flex items-center gap-5">
                    <Image
                      src={imageUrl}
                      alt={item.product.name}
                      width={80}
                      height={80}
                      className="hidden md:block"
                    />
                    <span>{item.product.name}</span>
                  </Link>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1 cursor-default">
                    <div className="flex flex-col sm:flex-row gap-1">
                      {item.product.sellingPrice && (
                        <h2 className="text-xs sm:text-sm">
                          {formatCurrency(item.product.sellingPrice)}
                        </h2>
                      )}

                      <h2
                        className={` text-xs sm:text-sm ${
                          item.product.sellingPrice &&
                          'line-through text-gray-400'
                        }`}
                      >
                        {formatCurrency(item.product.mrp)}
                      </h2>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <RatingStats
                    rating={item.product.averageRating}
                    isHalfStar={true}
                  />
                </TableCell>

                <TableCell>
                  <div className="flex justify-end items-center gap-5">
                    <CartButton
                      product={item.product.fullProduct}
                      size="icon"
                      className="w-8 h-8"
                      ariaLabel={`Add ${item.product.name} to cart`}
                    >
                      <PiHandbag className="w-5 h-5" aria-hidden="true" />
                    </CartButton>
                    <RemoveWishlistButton
                      productId={item.id}
                      productName={item.product.name}
                    />
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};

export default WishlistTable;
