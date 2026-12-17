/* eslint-disable react-hooks/exhaustive-deps */
'use client';
import { useCallback, useEffect, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { PiHandbag, PiLockSimple, PiSpinnerGap } from 'react-icons/pi';
import { z } from 'zod';

import { Link } from '@/components/parts/Link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { useSnapPay } from '@/hooks/useSnapPay';
import { isMidtransConfigured } from '@/lib/constants/midtrans';
import { ORDER_STATUS } from '@/lib/constants/orders';
import formatCurrency from '@/lib/currencyFormat';
import { shippingInformationValidation } from '@/lib/validation';
import { useGetCartItems } from '@/query/cart';
import { useGetUserInformation } from '@/query/user';
import { createOrder, updateOrder } from '@/repositories/order';
import { CheckoutMode } from '@/repositories/order/type';
import { SuccessPaymentResponse } from '@/types/midtrans';

const FREE_SHIPPING_THRESHOLD = 250000;

const CheckoutComponent = () => {
  const [checked, setChecked] = useState(false);
  const [checkoutMode, setCheckoutMode] = useState<CheckoutMode>(
    isMidtransConfigured ? 'midtrans_sandbox' : 'simulated'
  );

  const { toast } = useToast();

  const { snapPay } = useSnapPay();

  const { data: user } = useGetUserInformation();

  const address = user?.address;
  const userId = user?.id;

  const form = useForm<z.infer<typeof shippingInformationValidation>>({
    resolver: zodResolver(shippingInformationValidation),
    defaultValues: {
      firstName: '',
      lastName: '',
      address: '',
      city: '',
      state: '',
      zip: '',
      email: '',
      phone: '',
      notes: '',
    },
  });

  const { data: cartItems, isLoading: isCartLoading } = useGetCartItems(userId);

  const totalPrice =
    cartItems?.reduce((acc, item) => acc + item.amount, 0) ?? 0;
  const qualifiesForFreeShipping = totalPrice >= FREE_SHIPPING_THRESHOLD;

  const queryClient = useQueryClient();

  const router = useRouter();

  const createOrderMutation = useMutation({
    mutationFn: createOrder,
    onSuccess: ({ token, orderId, mode }) => {
      queryClient.invalidateQueries({
        queryKey: ['cart-items'],
      });

      queryClient.invalidateQueries({
        queryKey: ['orders'],
      });

      form.reset();

      if (mode === 'simulated') {
        toast({
          title: 'Order Confirmed (Simulated)',
          description: `Order #${orderId} marked as paid in Simulated Demo Mode.`,
        });
        router.replace(
          `/shopping-cart/checkout/complete?order_id=${orderId}&mode=simulated`
        );
        return;
      }

      snapPay(token, {
        onSuccess: async (result: SuccessPaymentResponse) => {
          const payload = {
            orderId: Number(result.order_id) || orderId,
            status: ORDER_STATUS.PAID,
            paymentMethod: result.payment_type,
          };

          await updateOrder(payload);

          router.replace(
            result.finish_redirect_url ||
              `/shopping-cart/checkout/complete?order_id=${orderId}`
          );
        },
        onClose: () => {
          router.replace(
            `/shopping-cart/checkout/success?order_id=${orderId}&token=${token}`
          );
        },
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Checkout Failed',
        description: error.message || 'Unable to create order.',
        variant: 'destructive',
      });
    },
  });

  const { isPending: isCreatingOrder } = createOrderMutation;

  const onSubmit = useCallback(
    (data: z.infer<typeof shippingInformationValidation>) => {
      if (!userId) return;

      const payload = {
        userId,
        checkoutMode,
        ...data,
        totalOrderAmount: totalPrice,
        orderItemList:
          cartItems?.map((item) => {
            return {
              productName: item.name,
              quantity: item.quantity,
              price: item.sellingPrice ? +item.sellingPrice : item.actualPrice,
              product: item.product,
              image: item.image,
              slug: item.slug,
            };
          }) || [],
      };

      createOrderMutation.mutate(payload);
    },

    [cartItems, totalPrice, checkoutMode, userId, createOrderMutation]
  );

  const existingAddress = () => {
    if (address) {
      form.setValue('firstName', address.firstName, { shouldValidate: true });
      form.setValue('lastName', address.lastName, { shouldValidate: true });
      form.setValue('address', address.address, { shouldValidate: true });
      form.setValue('city', address.city, { shouldValidate: true });
      form.setValue('state', address.state, { shouldValidate: true });
      form.setValue('zip', address.zip, { shouldValidate: true });
      form.setValue('email', address.email, { shouldValidate: true });
      form.setValue('phone', address.phone, { shouldValidate: true });
    }
  };

  useEffect(() => {
    if (checked) {
      existingAddress();
    } else {
      form.reset();
    }
  }, [checked]);

  if (!isCartLoading && userId && cartItems && cartItems.length === 0) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
          <PiHandbag className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-foreground">
          Your cart is empty
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Add fresh organic produce or pantry staples before heading to
          checkout.
        </p>
        <Button asChild className="mt-6 rounded-full">
          <Link href="/shop">Browse Products</Link>
        </Button>
      </Card>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Card className="p-6 lg:p-8">
              <div className="mb-6">
                <h2 className="font-serif text-2xl font-bold text-foreground">
                  Shipping Address
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Same-day cold-chain delivery across Greater Jakarta.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="firstName">First Name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          id="firstName"
                          placeholder="Your first name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="lastName">Last Name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          id="lastName"
                          placeholder="Your last name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="mt-4">
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="address">Street Address</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          id="address"
                          placeholder="Jl. Kemang Selatan..."
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="city">City</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          id="city"
                          placeholder="South Jakarta"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="state"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="state">Province</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          id="state"
                          placeholder="DKI Jakarta"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="zip"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="zip">Postal Code</FormLabel>
                      <FormControl>
                        <Input {...field} id="zip" placeholder="12730" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="email">Email</FormLabel>
                      <FormControl>
                        <Input {...field} id="email" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="phone">Phone</FormLabel>
                      <FormControl>
                        <Input {...field} id="phone" placeholder="+62 812..." />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {address && (
                <div className="flex items-center gap-2.5 pt-5">
                  <Checkbox
                    id="use-existing-address"
                    checked={checked}
                    onCheckedChange={() => setChecked(!checked)}
                  />
                  <label
                    htmlFor="use-existing-address"
                    className="cursor-pointer text-sm font-medium leading-none text-foreground"
                  >
                    Use saved shipping address
                  </label>
                </div>
              )}

              <div className="pt-5">
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="notes">
                        Delivery Notes (Optional)
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          id="notes"
                          placeholder="e.g. Ring the bell once; leave chilled box with security."
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </Card>
          </div>

          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-border pb-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-bold text-foreground">
                    Order Summary
                  </h2>
                  <span className="text-xs font-medium text-muted-foreground">
                    {cartItems?.length ?? 0}{' '}
                    {(cartItems?.length ?? 0) === 1 ? 'item' : 'items'}
                  </span>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-5">
                <div className="divide-y divide-border">
                  {cartItems?.map((item) => {
                    const unitPrice = item.sellingPrice || item.actualPrice;
                    const lineOriginalTotal = item.actualPrice * item.quantity;
                    const hasItemDiscount =
                      Boolean(item.sellingPrice) &&
                      item.sellingPrice < item.actualPrice;

                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-subtle p-1">
                            <Image
                              src={item.image}
                              alt={item.name}
                              width={48}
                              height={48}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {item.name}
                            </p>
                            <p className="tabular-price text-xs text-muted-foreground">
                              Qty {item.quantity} × {formatCurrency(unitPrice)}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-end">
                          <span className="tabular-price text-sm font-semibold text-foreground">
                            {formatCurrency(item.amount)}
                          </span>
                          {hasItemDiscount && (
                            <span className="tabular-price text-xs text-muted-foreground line-through">
                              {formatCurrency(lineOriginalTotal)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2.5 border-t border-border pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="tabular-price font-semibold text-foreground">
                      {formatCurrency(totalPrice)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Cold-Chain Delivery
                    </span>
                    <span className="font-semibold text-primary">
                      {qualifiesForFreeShipping
                        ? 'Free'
                        : 'Complimentary (Demo)'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-3">
                    <span className="text-base font-bold text-foreground">
                      Total
                    </span>
                    <span className="tabular-price text-xl font-bold text-primary">
                      {formatCurrency(totalPrice)}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 border-t border-border pt-4">
                  <p className="text-sm font-semibold text-foreground">
                    Payment Method
                  </p>

                  <label
                    className={`flex flex-col gap-1.5 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                      checkoutMode === 'simulated'
                        ? 'border-primary bg-primary-soft/50'
                        : 'border-border bg-card hover:bg-muted/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <input
                          type="radio"
                          name="checkoutMode"
                          value="simulated"
                          checked={checkoutMode === 'simulated'}
                          onChange={() => setCheckoutMode('simulated')}
                          className="accent-primary"
                        />
                        Simulated Instant Checkout
                      </span>
                      <Badge className="border-transparent bg-amber-100 text-amber-800 text-[10px]">
                        Demo Mode
                      </Badge>
                    </div>
                    <p className="pl-5 text-xs text-muted-foreground">
                      Instant test approval — no real charge.
                    </p>
                  </label>

                  <label
                    className={`flex flex-col gap-1.5 rounded-xl border p-3.5 transition-colors ${
                      !isMidtransConfigured
                        ? 'border-border bg-muted/50 opacity-60 cursor-not-allowed'
                        : checkoutMode === 'midtrans_sandbox'
                          ? 'border-primary bg-primary-soft/50 cursor-pointer'
                          : 'border-border bg-card hover:bg-muted/40 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <input
                          type="radio"
                          name="checkoutMode"
                          value="midtrans_sandbox"
                          disabled={!isMidtransConfigured}
                          checked={checkoutMode === 'midtrans_sandbox'}
                          onChange={() => setCheckoutMode('midtrans_sandbox')}
                          className="accent-primary"
                        />
                        Midtrans Online Payment
                      </span>
                      <Badge variant="organic" className="text-[10px]">
                        Sandbox
                      </Badge>
                    </div>
                    <p className="pl-5 text-xs text-muted-foreground">
                      {isMidtransConfigured
                        ? 'QRIS · Virtual Account · GoPay · Credit Card'
                        : 'Midtrans Sandbox key not configured in this environment.'}
                    </p>
                  </label>
                </div>
              </CardContent>

              <CardFooter className="flex flex-col gap-3 border-t border-border bg-muted/20 pt-5">
                <Button
                  className="h-11 w-full rounded-full"
                  disabled={
                    isCreatingOrder ||
                    !form.formState.isValid ||
                    !cartItems?.length
                  }
                  type="submit"
                >
                  {isCreatingOrder ? (
                    <PiSpinnerGap
                      className="h-5 w-5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    'Complete Order'
                  )}
                </Button>
                <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <PiLockSimple className="h-3.5 w-3.5" aria-hidden="true" />
                  256-bit encrypted checkout · Chilled courier from Kemang
                </p>
              </CardFooter>
            </Card>
          </div>
        </div>
      </form>
    </Form>
  );
};

export default CheckoutComponent;
