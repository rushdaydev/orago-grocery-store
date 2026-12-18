/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from 'react';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import { PiHandbag, PiMinus, PiPlus, PiTruck } from 'react-icons/pi';

import emptyCartIllustration from '@/assets/illustrations/empty_cart.svg?url';
import { Link } from '@/components/parts/Link';
import RemoveCartItem from '@/components/parts/ShoppingCart/RemoveCartItem';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useToast } from '@/components/ui/use-toast';
import formatCurrency from '@/lib/currencyFormat';
import { useGetCartItems } from '@/query/cart';
import { removeCartItem, updateCart } from '@/repositories/cart';
import { CartItemSummary } from '@/repositories/cart/types';

const FREE_SHIPPING_THRESHOLD = 250000;

type UserCartSidebarProps = {
  userId: string | undefined;
};

const ShoppingCartSidebar = ({ userId }: UserCartSidebarProps) => {
  const { data: cartItems, refetch } = useGetCartItems(userId);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  useEffect(() => {
    refetch();
  }, [userId]);

  const updateCartMutation = useMutation({
    mutationFn: updateCart,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart-items'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Could not update basket',
        description: error.message || 'Please try again.',
        variant: 'destructive',
      });
    },
  });

  const removeCartMutation = useMutation({
    mutationFn: removeCartItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart-items'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Could not remove item',
        description: error.message || 'Please try again.',
        variant: 'destructive',
      });
    },
  });

  const isMutatingItem =
    updateCartMutation.isPending || removeCartMutation.isPending;

  const handleDecrease = (item: CartItemSummary) => {
    if (item.quantity <= 1) {
      removeCartMutation.mutate(item.id);
      return;
    }

    const unitPrice = item.sellingPrice || item.actualPrice;
    const nextQty = item.quantity - 1;
    updateCartMutation.mutate({
      cartId: item.id,
      quantity: nextQty,
      amount: unitPrice * nextQty,
    });
  };

  const handleIncrease = (item: CartItemSummary) => {
    const unitPrice = item.sellingPrice || item.actualPrice;
    const nextQty = item.quantity + 1;
    updateCartMutation.mutate({
      cartId: item.id,
      quantity: nextQty,
      amount: unitPrice * nextQty,
    });
  };

  const totalPrice =
    cartItems?.reduce((acc, item) => acc + item.amount, 0) ?? 0;
  const itemCount = cartItems?.length ?? 0;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - totalPrice
  );
  const progressPercent = Math.min(
    100,
    Math.round((totalPrice / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={`Shopping basket (${itemCount} items)`}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-3.5 py-2 text-primary-foreground transition-colors hover:bg-hard-primary"
        >
          <PiHandbag className="h-5 w-5" aria-hidden="true" />
          <span className="hidden text-sm font-semibold sm:inline">Cart</span>
          <Badge variant="terracotta" className="px-2 py-0 text-[11px]">
            {itemCount}
          </Badge>
        </button>
      </SheetTrigger>

      <SheetContent className="flex w-full flex-col justify-between p-0 sm:max-w-[420px]">
        <div>
          <SheetHeader className="border-b border-border px-6 py-4 text-left">
            <SheetTitle className="font-serif text-xl font-bold text-foreground">
              Your Basket ({itemCount} {itemCount === 1 ? 'item' : 'items'})
            </SheetTitle>
          </SheetHeader>

          <div className="bg-primary-soft px-6 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-primary">
              <PiTruck className="h-4 w-4 shrink-0" aria-hidden="true" />
              {remainingForFreeShipping > 0 ? (
                <span>
                  Add {formatCurrency(remainingForFreeShipping)} more for
                  complimentary South Jakarta delivery
                </span>
              ) : (
                <span>Complimentary South Jakarta delivery unlocked!</span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-primary/15">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {itemCount === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <Image
              src={emptyCartIllustration}
              width={180}
              height={180}
              alt="Empty basket"
              className="h-[180px] w-[180px]"
            />
            <p className="font-serif text-lg font-semibold text-foreground">
              Your basket is waiting for today&apos;s harvest.
            </p>
            <SheetClose asChild>
              <Link href="/shop">
                <Button className="rounded-full px-6">Explore Harvest</Button>
              </Link>
            </SheetClose>
          </div>
        ) : (
          <ScrollArea className="flex-1 px-6">
            <div className="divide-y divide-border">
              {cartItems?.map((item) => {
                const unitPrice = item.sellingPrice || item.actualPrice;

                return (
                  <div key={item.id} className="flex items-start gap-4 py-4">
                    <Link
                      href={`/shop/all/${item.slug}`}
                      className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-subtle"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={80}
                        height={80}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/shop/all/${item.slug}`}
                          className="line-clamp-2 text-sm font-semibold leading-snug text-foreground hover:text-primary"
                        >
                          {item.name}
                        </Link>
                        <RemoveCartItem productId={item.id} />
                      </div>

                      <p className="tabular-price text-xs text-muted-foreground">
                        {formatCurrency(unitPrice)}
                      </p>

                      <div className="flex items-center justify-between pt-2">
                        <div
                          className="inline-flex items-center gap-2.5 rounded-full border border-border bg-background px-1.5 py-0.5"
                          role="group"
                          aria-label={`Quantity for ${item.name}`}
                        >
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            disabled={isMutatingItem}
                            onClick={() => handleDecrease(item)}
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-subtle disabled:opacity-50"
                          >
                            <PiMinus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <span className="tabular-price min-w-[1rem] text-center text-xs font-semibold text-foreground">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            disabled={isMutatingItem}
                            onClick={() => handleIncrease(item)}
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-subtle disabled:opacity-50"
                          >
                            <PiPlus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="tabular-price text-sm font-semibold text-foreground">
                          {formatCurrency(item.amount)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}

        {itemCount > 0 && (
          <div className="space-y-3 border-t border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Subtotal
              </span>
              <span className="tabular-price text-lg font-bold text-foreground">
                {formatCurrency(totalPrice)}
              </span>
            </div>

            <SheetClose asChild>
              <Link href="/shopping-cart/checkout" className="block">
                <Button className="h-11 w-full rounded-full">
                  Proceed to Checkout
                </Button>
              </Link>
            </SheetClose>

            <SheetClose asChild>
              <Link href="/shopping-cart" className="block">
                <Button className="w-full rounded-full" variant="soft">
                  View Full Cart
                </Button>
              </Link>
            </SheetClose>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default ShoppingCartSidebar;
