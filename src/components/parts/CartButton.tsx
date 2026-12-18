'use client';
import { useCallback } from 'react';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { PiMinus, PiPlus, PiSpinnerGap } from 'react-icons/pi';

import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/context/useAuth';
import { cn } from '@/lib/utils';
import { useGetCartItems } from '@/query/cart';
import { addToCart, removeCartItem, updateCart } from '@/repositories/cart';
import { Product } from '@/repositories/products/types';

import { Link } from './Link';

type CartButtonProps = {
  product: Product;
  quantity?: number;
  size?: 'icon' | 'default' | 'sm';
  variant?: 'default' | 'soft' | 'accent' | 'outline';
  showStepperWhenInCart?: boolean;
  children?: React.ReactNode;
  className?: string;
  ariaLabel?: string;
};
const CartButton = ({
  product,
  size = 'default',
  variant = 'default',
  showStepperWhenInCart = false,
  children,
  className,
  ariaLabel,

  quantity = 1,
}: CartButtonProps) => {
  const { user } = useAuth();

  const router = useRouter();

  const queryClient = useQueryClient();

  const { toast } = useToast();

  const { data: cartItems } = useGetCartItems(
    showStepperWhenInCart ? user?.id : undefined
  );

  const cartItem =
    showStepperWhenInCart && user
      ? cartItems?.find((item) => item.product === product.id)
      : undefined;

  const addToCartMutation = useMutation({
    mutationFn: addToCart,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['cart-items'],
      });

      toast({
        title: 'Success',
        description: `${product.attributes.name} added to cart`,
        action: (
          <Link href="/shopping-cart/checkout">
            <Button className="bg-white text-black hover:bg-white ">
              Checkout
            </Button>
          </Link>
        ),
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Could not add to basket',
        description: error.message || 'Please try again.',
        variant: 'destructive',
      });
    },
  });

  const updateCartMutation = useMutation({
    mutationFn: updateCart,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['cart-items'],
      });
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
      queryClient.invalidateQueries({
        queryKey: ['cart-items'],
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Could not remove item',
        description: error.message || 'Please try again.',
        variant: 'destructive',
      });
    },
  });

  const { isPending: isAddingToCart } = addToCartMutation;
  const isMutatingStepper =
    updateCartMutation.isPending || removeCartMutation.isPending;

  const productTotalPrice = product.attributes.sellingPrice
    ? product.attributes.sellingPrice
    : product.attributes.mrp;

  const onSubmit = useCallback(() => {
    if (!user) {
      toast({
        title: 'Sign in required',
        description: 'Please sign in to add items to your basket.',
      });
      router.push('/login');
      return;
    }

    const payload = {
      quantity,
      amount: productTotalPrice * quantity,
      productId: product.id,
      userId: user?.id,
    };

    addToCartMutation.mutate(payload);
  }, [
    addToCartMutation,
    product.id,
    quantity,
    user,
    productTotalPrice,
    router,
    toast,
  ]);

  if (cartItem) {
    const handleDecrease = () => {
      if (cartItem.quantity <= 1) {
        removeCartMutation.mutate(cartItem.id);
        return;
      }

      const nextQty = cartItem.quantity - 1;
      updateCartMutation.mutate({
        cartId: cartItem.id,
        quantity: nextQty,
        amount: productTotalPrice * nextQty,
      });
    };

    const handleIncrease = () => {
      const nextQty = cartItem.quantity + 1;
      updateCartMutation.mutate({
        cartId: cartItem.id,
        quantity: nextQty,
        amount: productTotalPrice * nextQty,
      });
    };

    return (
      <div
        className={cn(
          'flex h-11 items-center justify-between gap-1 rounded-full bg-primary px-1.5 text-primary-foreground sm:h-9',
          className
        )}
      >
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={isMutatingStepper}
          onClick={handleDecrease}
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-hard-primary disabled:opacity-50"
        >
          <PiMinus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <span className="tabular-price min-w-[2ch] text-center text-xs font-semibold">
          {cartItem.quantity}
        </span>

        <button
          type="button"
          aria-label="Increase quantity"
          disabled={isMutatingStepper}
          onClick={handleIncrease}
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-hard-primary disabled:opacity-50"
        >
          <PiPlus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <Button
      type="button"
      variant={variant}
      aria-label={ariaLabel}
      className={cn(
        `rounded-full ${size !== 'icon' ? 'w-full' : ''}`,
        className
      )}
      size={size}
      onClick={() => onSubmit()}
      disabled={isAddingToCart}
    >
      {isAddingToCart ? (
        <PiSpinnerGap className="animate-spin w-5 h-5" aria-hidden="true" />
      ) : (
        <>{children}</>
      )}
    </Button>
  );
};

export default CartButton;
