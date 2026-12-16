import { z } from 'zod';

import { AuthoritativeOrderItem } from '@/lib/checkout/orderPricing';

const MIDTRANS_SANDBOX_SNAP_URL =
  'https://app.sandbox.midtrans.com/snap/v1/transactions';

const midtransSnapResponseSchema = z.object({
  token: z.string().min(1),
  redirect_url: z.string().url(),
});

export type CreateMidtransSnapParams = {
  midtransOrderId: string;
  grossAmount: number;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  };
  items: AuthoritativeOrderItem[];
  finishCallbackUrl?: string;
};

export type MidtransSnapResult =
  | {
      data: {
        token: string;
        redirectUrl: string;
      };
      error: null;
    }
  | {
      data: null;
      error: string;
    };

export async function createMidtransSnapTransaction(
  params: CreateMidtransSnapParams
): Promise<MidtransSnapResult> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (!serverKey) {
    return {
      data: null,
      error: 'MIDTRANS_SERVER_KEY is not configured on the server.',
    };
  }

  const authHeader = Buffer.from(`${serverKey}:`).toString('base64');

  const body = {
    transaction_details: {
      order_id: params.midtransOrderId,
      gross_amount: params.grossAmount,
    },
    item_details: params.items.map((item) => ({
      id: String(item.productId),
      price: item.price,
      quantity: item.quantity,
      name: item.productName.slice(0, 50),
    })),
    customer_details: {
      first_name: params.customer.firstName,
      last_name: params.customer.lastName,
      email: params.customer.email,
      phone: params.customer.phone,
      shipping_address: {
        first_name: params.customer.firstName,
        last_name: params.customer.lastName,
        email: params.customer.email,
        phone: params.customer.phone,
        address: params.customer.address,
        city: params.customer.city,
        postal_code: params.customer.postalCode,
        country_code: 'IDN',
      },
    },
    ...(params.finishCallbackUrl
      ? {
          callbacks: {
            finish: params.finishCallbackUrl,
          },
        }
      : {}),
  };

  try {
    const response = await fetch(MIDTRANS_SANDBOX_SNAP_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Basic ${authHeader}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return {
        data: null,
        error: `Midtrans Snap request failed (${response.status}): ${errorText}`,
      };
    }

    const rawJson: unknown = await response.json();
    const parsed = midtransSnapResponseSchema.safeParse(rawJson);

    if (!parsed.success) {
      return {
        data: null,
        error: 'Invalid response received from Midtrans Snap API.',
      };
    }

    return {
      data: {
        token: parsed.data.token,
        redirectUrl: parsed.data.redirect_url,
      },
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to reach Midtrans Snap API.',
    };
  }
}
