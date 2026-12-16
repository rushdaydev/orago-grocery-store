import { NextResponse } from 'next/server';

import {
  mapMidtransPaymentStatus,
  midtransWebhookSchema,
  parseMidtransOrderId,
  verifyMidtransSignature,
} from '@/lib/checkout/orderPricing';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export async function POST(request: Request) {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (!serverKey) {
    return NextResponse.json(
      { data: null, error: 'MIDTRANS_SERVER_KEY is not configured.' },
      { status: 500 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { data: null, error: 'Invalid JSON webhook payload.' },
      { status: 400 }
    );
  }

  const parsed = midtransWebhookSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { data: null, error: 'Invalid Midtrans notification payload.' },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  const isValidSignature = verifyMidtransSignature({
    orderId: payload.order_id,
    statusCode: payload.status_code,
    grossAmount: payload.gross_amount,
    serverKey,
    signatureKey: payload.signature_key,
  });

  if (!isValidSignature) {
    return NextResponse.json(
      { data: null, error: 'Invalid Midtrans signature.' },
      { status: 401 }
    );
  }

  const orderId = parseMidtransOrderId(payload.order_id);
  if (!orderId) {
    return NextResponse.json(
      { data: null, error: 'Malformed order_id in webhook payload.' },
      { status: 400 }
    );
  }

  const paymentStatus = mapMidtransPaymentStatus(
    payload.transaction_status,
    payload.fraud_status
  );

  const admin = createSupabaseAdminClient();
  const { data: updatedOrder, error: orderUpdateError } = await admin
    .from('orders')
    .update({
      payment_status: paymentStatus,
      payment_method: payload.payment_type ?? null,
    })
    .eq('id', orderId)
    .select('id')
    .maybeSingle();

  if (orderUpdateError) {
    return NextResponse.json(
      { data: null, error: 'Failed to update order payment status.' },
      { status: 500 }
    );
  }

  if (!updatedOrder) {
    return NextResponse.json(
      { data: null, error: `Order ${orderId} not found.` },
      { status: 404 }
    );
  }

  await admin
    .from('payments')
    .update({ raw_status: payload.transaction_status })
    .eq('order_id', orderId);

  return NextResponse.json(
    {
      data: {
        orderId,
        paymentStatus,
      },
      error: null,
    },
    { status: 200 }
  );
}
