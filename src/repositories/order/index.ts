import { createSupabaseBrowserClient } from '@/lib/supabase/client';

import {
  CreateOrderResponse,
  GetOrder,
  GetOrderDetailsResponse,
  GetOrdersResponse,
  OrderPayload,
  UpdateOrderPayload,
  UpdateOrderResponse,
} from './type';

type RawOrderItem = {
  product_name: string;
  quantity: number;
  price: number;
  image_url: string | null;
  slug: string | null;
};

type RawPayment = {
  id: number;
  token: string;
  provider: string;
  redirect_url: string | null;
};

type RawOrderRow = {
  id: number;
  first_name: string;
  last_name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  email: string;
  phone: string;
  total_order_amount: number;
  payment_status: string;
  payment_method: string | null;
  order_status: string;
  checkout_mode: string;
  created_at: string;
  updated_at: string;
  order_items?: RawOrderItem[] | null;
  payments?: RawPayment | RawPayment[] | null;
};

function mapOrderRowToDto(row: RawOrderRow): GetOrder {
  const paymentRecord = Array.isArray(row.payments)
    ? row.payments[0] ?? null
    : row.payments ?? null;

  return {
    id: row.id,
    attributes: {
      firstName: row.first_name,
      lastName: row.last_name,
      address: row.address,
      city: row.city,
      state: row.state,
      zip: row.zip,
      email: row.email,
      phone: row.phone,
      totalOrderAmount: Number(row.total_order_amount),
      paymentStatus: row.payment_status,
      paymentMethod: row.payment_method ?? '',
      orderStatus: row.order_status,
      checkoutMode: row.checkout_mode,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      orderItemList: (row.order_items ?? []).map((item) => ({
        productName: item.product_name,
        quantity: item.quantity,
        price: Number(item.price),
        image: item.image_url ?? '/images/banner-2.webp',
        slug: item.slug ?? '',
      })),
      payment: {
        data: paymentRecord
          ? {
              id: paymentRecord.id,
              attributes: {
                token: paymentRecord.token,
                paymentMethod: paymentRecord.provider,
                redirect_url: paymentRecord.redirect_url ?? '',
              },
            }
          : null,
      },
    },
  };
}

export const createOrder = async (
  payload: OrderPayload
): Promise<CreateOrderResponse> => {
  const response = await fetch('/api/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      firstName: payload.firstName,
      lastName: payload.lastName,
      address: payload.address,
      city: payload.city,
      state: payload.state,
      zip: payload.zip,
      email: payload.email,
      phone: payload.phone,
      checkoutMode: payload.checkoutMode ?? 'midtrans_sandbox',
      items: payload.orderItemList.map((item) => ({
        productId: item.product,
        quantity: item.quantity,
      })),
    }),
  });

  const result = await response.json();

  if (!response.ok || result.error || !result.data) {
    throw new Error(result.error ?? 'Failed to create order.');
  }

  return {
    id: result.data.orderId,
    orderId: result.data.orderId,
    token: result.data.token,
    redirect_url: result.data.redirect_url ?? '',
    mode: result.data.mode,
    paymentStatus: result.data.paymentStatus,
  };
};

export const getOrders = async (
  userId: string | undefined,
  page: number,
  pageSize: number | undefined
): Promise<GetOrdersResponse | null> => {
  if (!userId) return null;

  const supabase = createSupabaseBrowserClient();
  const limit = pageSize ?? 10;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from('orders')
    .select('*, order_items(*), payments(*)', { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (pageSize) {
    query = query.range(from, to);
  }

  const { data, error, count } = await query;

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as unknown as RawOrderRow[];
  const total = count ?? rows.length;
  const pageCount = Math.max(1, Math.ceil(total / limit));

  return {
    data: rows.map(mapOrderRowToDto),
    meta: {
      pagination: {
        page,
        pageSize: limit,
        pageCount,
        total,
      },
    },
  };
};

export const updateOrder = async (
  payload: UpdateOrderPayload
): Promise<UpdateOrderResponse> => {
  // Payment status updates are verified server-side via Midtrans webhook.
  return {
    id: payload.orderId,
    orderId: payload.orderId,
    token: '',
    redirect_url: '',
  };
};

export const getOrderDetails = async (
  orderId: number
): Promise<GetOrderDetailsResponse> => {
  const supabase = createSupabaseBrowserClient();

  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*), payments(*)')
    .eq('id', orderId)
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? 'Order not found.');
  }

  const row = data as unknown as RawOrderRow;
  return {
    data: mapOrderRowToDto(row),
  };
};
