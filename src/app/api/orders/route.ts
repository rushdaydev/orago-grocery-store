import { NextResponse } from 'next/server';

import { createMidtransSnapTransaction } from '@/lib/checkout/midtrans';
import {
  calculateAuthoritativeOrder,
  createOrderRequestSchema,
  formatMidtransOrderId,
  isSimulatedCheckoutEnabled,
  matchCartItemsToRequest,
} from '@/lib/checkout/orderPricing';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { data: null, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { data: null, error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const parsed = createOrderRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        data: null,
        error: parsed.error.issues[0]?.message ?? 'Invalid order payload.',
      },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  const isSimulated = payload.checkoutMode === 'simulated';
  if (isSimulated && !isSimulatedCheckoutEnabled()) {
    return NextResponse.json(
      {
        data: null,
        error: 'Simulated checkout is disabled in this environment.',
      },
      { status: 403 }
    );
  }

  const productIds = Array.from(
    new Set(payload.items.map((item) => item.productId))
  );

  const admin = createSupabaseAdminClient();
  const { data: claimedCartRows, error: claimError } = await admin
    .from('user_carts')
    .delete()
    .eq('user_id', user.id)
    .in('product_id', productIds)
    .select('product_id, quantity, amount');

  if (claimError) {
    return NextResponse.json(
      { data: null, error: 'Failed to reserve cart items.' },
      { status: 500 }
    );
  }

  const restoreClaimedCart = async () => {
    if (!claimedCartRows || claimedCartRows.length === 0) return;
    await admin.from('user_carts').upsert(
      claimedCartRows.map((row) => ({
        user_id: user.id,
        product_id: row.product_id,
        quantity: row.quantity,
        amount: row.amount,
      })),
      { onConflict: 'user_id,product_id' }
    );
  };

  const matchedCart = matchCartItemsToRequest(
    payload.items,
    claimedCartRows ?? []
  );
  if (matchedCart.error || !matchedCart.data) {
    await restoreClaimedCart();
    return NextResponse.json(
      {
        data: null,
        error:
          matchedCart.error ??
          'Your cart is empty or this order was already submitted.',
      },
      { status: 409 }
    );
  }

  const { data: products, error: productsError } = await supabase
    .from('products')
    .select('id, name, slug, selling_price, image_urls, published_at')
    .in('id', productIds)
    .not('published_at', 'is', null);

  if (productsError) {
    await restoreClaimedCart();
    return NextResponse.json(
      { data: null, error: 'Failed to load products for order validation.' },
      { status: 500 }
    );
  }

  const authoritative = calculateAuthoritativeOrder(
    matchedCart.data,
    products ?? []
  );
  if (authoritative.error || !authoritative.data) {
    await restoreClaimedCart();
    return NextResponse.json(
      { data: null, error: authoritative.error ?? 'Invalid order items.' },
      { status: 400 }
    );
  }

  const { data: createdOrder, error: orderError } = await admin
    .from('orders')
    .insert({
      user_id: user.id,
      first_name: payload.firstName,
      last_name: payload.lastName,
      address: payload.address,
      city: payload.city,
      state: payload.state,
      zip: payload.zip,
      email: payload.email,
      phone: payload.phone,
      total_order_amount: authoritative.data.totalOrderAmount,
      payment_status: isSimulated ? 'PAID' : 'UNPAID',
      order_status: 'ORDER_RECEIVED',
      payment_method: isSimulated ? 'SIMULATED_CHECKOUT' : null,
      checkout_mode: payload.checkoutMode,
    })
    .select('id')
    .single();

  if (orderError || !createdOrder) {
    await restoreClaimedCart();
    return NextResponse.json(
      { data: null, error: 'Failed to create order record.' },
      { status: 500 }
    );
  }

  const orderItemsToInsert = authoritative.data.items.map((item) => ({
    order_id: createdOrder.id,
    product_id: item.productId,
    product_name: item.productName,
    image_url: item.imageUrl,
    slug: item.slug,
    quantity: item.quantity,
    price: item.price,
  }));

  const { error: orderItemsError } = await admin
    .from('order_items')
    .insert(orderItemsToInsert);

  if (orderItemsError) {
    await admin.from('orders').delete().eq('id', createdOrder.id);
    await restoreClaimedCart();
    return NextResponse.json(
      { data: null, error: 'Failed to record order items.' },
      { status: 500 }
    );
  }

  if (isSimulated) {
    const simulatedToken = `SIMULATED-${createdOrder.id}`;
    const { error: paymentError } = await admin.from('payments').insert({
      order_id: createdOrder.id,
      token: simulatedToken,
      redirect_url: null,
      provider: 'simulated',
      raw_status: 'simulated_paid',
    });

    if (paymentError) {
      await admin.from('orders').delete().eq('id', createdOrder.id);
      await restoreClaimedCart();
      return NextResponse.json(
        { data: null, error: 'Failed to record simulated payment.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        data: {
          orderId: createdOrder.id,
          mode: 'simulated',
          paymentStatus: 'PAID',
          totalOrderAmount: authoritative.data.totalOrderAmount,
          token: simulatedToken,
          redirect_url: null,
        },
        error: null,
      },
      { status: 201 }
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, '');
  const snapResult = await createMidtransSnapTransaction({
    midtransOrderId: formatMidtransOrderId(createdOrder.id),
    grossAmount: authoritative.data.totalOrderAmount,
    customer: {
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: payload.email,
      phone: payload.phone,
      address: payload.address,
      city: payload.city,
      postalCode: payload.zip,
    },
    items: authoritative.data.items,
    finishCallbackUrl: appUrl
      ? `${appUrl}/shopping-cart/checkout/success?order_id=${createdOrder.id}`
      : undefined,
  });

  if (snapResult.error || !snapResult.data) {
    await admin
      .from('orders')
      .update({ payment_status: 'CANCELED' })
      .eq('id', createdOrder.id);
    await restoreClaimedCart();

    return NextResponse.json(
      { data: null, error: snapResult.error ?? 'Midtrans Snap error.' },
      { status: 502 }
    );
  }

  const { error: paymentError } = await admin.from('payments').insert({
    order_id: createdOrder.id,
    token: snapResult.data.token,
    redirect_url: snapResult.data.redirectUrl,
    provider: 'midtrans_sandbox',
    raw_status: 'pending',
  });

  if (paymentError) {
    await restoreClaimedCart();
    return NextResponse.json(
      { data: null, error: 'Failed to record Midtrans payment token.' },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      data: {
        orderId: createdOrder.id,
        mode: 'midtrans_sandbox',
        paymentStatus: 'UNPAID',
        totalOrderAmount: authoritative.data.totalOrderAmount,
        token: snapResult.data.token,
        redirect_url: snapResult.data.redirectUrl,
      },
      error: null,
    },
    { status: 201 }
  );
}
