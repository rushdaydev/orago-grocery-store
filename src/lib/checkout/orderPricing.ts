import { createHash, timingSafeEqual } from 'node:crypto';

import { z } from 'zod';

export type CheckoutMode = 'midtrans_sandbox' | 'simulated';
export type OrderPaymentStatus = 'PAID' | 'UNPAID' | 'CANCELED' | 'EXPIRED';

export type ClaimedCartRow = {
  product_id: number;
  quantity: number;
};

export const orderItemInputSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(99),
});

export const createOrderRequestSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(100),
  lastName: z.string().trim().min(1, 'Last name is required').max(100),
  address: z.string().trim().min(3, 'Address is required').max(500),
  city: z.string().trim().min(1, 'City is required').max(100),
  state: z.string().trim().min(1, 'State is required').max(100),
  zip: z.string().trim().min(2, 'ZIP code is required').max(20),
  email: z.string().trim().email('Valid email is required').max(255),
  phone: z.string().trim().min(6, 'Phone is required').max(30),
  checkoutMode: z.enum(['midtrans_sandbox', 'simulated']),
  items: z.array(orderItemInputSchema).min(1, 'At least one item is required'),
});

export type CreateOrderRequest = z.infer<typeof createOrderRequestSchema>;
export type OrderItemInput = z.infer<typeof orderItemInputSchema>;

export const midtransWebhookSchema = z.object({
  order_id: z.string().trim().min(1),
  status_code: z.string().trim().min(1),
  gross_amount: z.string().trim().min(1),
  signature_key: z.string().trim().min(1),
  transaction_status: z.string().trim().min(1),
  fraud_status: z.string().trim().optional(),
  payment_type: z.string().trim().optional(),
});

export type MidtransWebhookPayload = z.infer<typeof midtransWebhookSchema>;

export type AuthoritativeProductRecord = {
  id: number;
  name: string;
  slug: string;
  selling_price: number;
  image_urls: unknown;
  published_at: string | null;
};

export type AuthoritativeOrderItem = {
  productId: number;
  productName: string;
  slug: string;
  imageUrl: string | null;
  quantity: number;
  price: number;
};

export type AuthoritativeOrderResult =
  | {
      data: {
        items: AuthoritativeOrderItem[];
        totalOrderAmount: number;
      };
      error: null;
    }
  | {
      data: null;
      error: string;
    };

function extractPrimaryImageUrl(imageUrls: unknown): string | null {
  if (!Array.isArray(imageUrls) || imageUrls.length === 0) {
    return null;
  }
  const first = imageUrls[0];
  return typeof first === 'string' && first.length > 0 ? first : null;
}

/**
 * Computes authoritative line items and total amount strictly from database
 * product records, ignoring any client-supplied prices or totals.
 */
export function calculateAuthoritativeOrder(
  requestedItems: OrderItemInput[],
  dbProducts: AuthoritativeProductRecord[]
): AuthoritativeOrderResult {
  if (requestedItems.length === 0) {
    return { data: null, error: 'Order must contain at least one item.' };
  }

  const productMap = new Map<number, AuthoritativeProductRecord>();
  for (const product of dbProducts) {
    if (product.published_at !== null) {
      productMap.set(product.id, product);
    }
  }

  const aggregatedQuantities = new Map<number, number>();
  for (const item of requestedItems) {
    const nextQty =
      (aggregatedQuantities.get(item.productId) ?? 0) + item.quantity;
    aggregatedQuantities.set(item.productId, nextQty);
  }

  const resolvedItems: AuthoritativeOrderItem[] = [];
  let totalOrderAmount = 0;

  for (const [productId, quantity] of Array.from(
    aggregatedQuantities.entries()
  )) {
    const product = productMap.get(productId);
    if (!product) {
      return {
        data: null,
        error: `Product ${productId} is unavailable or does not exist.`,
      };
    }

    const price = product.selling_price;
    totalOrderAmount += price * quantity;
    resolvedItems.push({
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      imageUrl: extractPrimaryImageUrl(product.image_urls),
      quantity,
      price,
    });
  }

  return {
    data: {
      items: resolvedItems,
      totalOrderAmount,
    },
    error: null,
  };
}

export function formatMidtransOrderId(orderId: number): string {
  return `ORAGO-${orderId}`;
}

export function parseMidtransOrderId(rawOrderId: string): number | null {
  const trimmed = rawOrderId.trim();
  const match = /^(?:ORAGO-)?([1-9]\d*)$/.exec(trimmed);
  if (!match) {
    return null;
  }
  const parsed = Number(match[1]);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export function computeMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  serverKey: string;
}): string {
  const payload = `${params.orderId}${params.statusCode}${params.grossAmount}${params.serverKey}`;
  return createHash('sha512').update(payload).digest('hex');
}

export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  serverKey: string;
  signatureKey: string;
}): boolean {
  const expected = computeMidtransSignature({
    orderId: params.orderId,
    statusCode: params.statusCode,
    grossAmount: params.grossAmount,
    serverKey: params.serverKey,
  });

  const expectedBuffer = Buffer.from(expected.toLowerCase(), 'utf8');
  const receivedBuffer = Buffer.from(
    params.signatureKey.trim().toLowerCase(),
    'utf8'
  );

  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, receivedBuffer);
}

export function mapMidtransPaymentStatus(
  transactionStatus: string,
  fraudStatus?: string
): OrderPaymentStatus {
  const normalizedStatus = transactionStatus.trim().toLowerCase();
  const normalizedFraud = fraudStatus?.trim().toLowerCase();

  switch (normalizedStatus) {
    case 'settlement':
      return 'PAID';
    case 'capture':
      if (normalizedFraud === 'challenge') return 'UNPAID';
      if (normalizedFraud === 'deny') return 'CANCELED';
      return 'PAID';
    case 'pending':
      return 'UNPAID';
    case 'expire':
      return 'EXPIRED';
    case 'cancel':
    case 'deny':
    case 'failure':
      return 'CANCELED';
    default:
      return 'UNPAID';
  }
}

/**
 * Matches requested product IDs against atomically claimed DB cart rows and
 * resolves authoritative cart quantities, ignoring client-submitted quantities.
 */
export function matchCartItemsToRequest(
  requestedItems: OrderItemInput[],
  claimedCartRows: ClaimedCartRow[]
): { data: OrderItemInput[]; error: null } | { data: null; error: string } {
  if (claimedCartRows.length === 0) {
    return {
      data: null,
      error: 'Your cart is empty or this order was already submitted.',
    };
  }

  const claimedMap = new Map<number, number>();
  for (const row of claimedCartRows) {
    claimedMap.set(row.product_id, row.quantity);
  }

  const requestedProductIds = Array.from(
    new Set(requestedItems.map((item) => item.productId))
  );

  for (const productId of requestedProductIds) {
    if (!claimedMap.has(productId)) {
      return {
        data: null,
        error: 'Your cart is out of date. Please refresh and try again.',
      };
    }
  }

  return {
    data: requestedProductIds.map((productId) => ({
      productId,
      quantity: claimedMap.get(productId)!,
    })),
    error: null,
  };
}

/**
 * Enables simulated checkout when explicitly flagged true, or outside
 * production when unset.
 */
export function isSimulatedCheckoutEnabled(
  env: NodeJS.ProcessEnv = process.env
): boolean {
  const rawFlag = (
    env.ENABLE_SIMULATED_CHECKOUT ?? env.NEXT_PUBLIC_ENABLE_SIMULATED_CHECKOUT
  )
    ?.trim()
    .toLowerCase();

  if (rawFlag === 'true') return true;
  if (rawFlag === 'false') return false;
  return env.NODE_ENV !== 'production';
}
