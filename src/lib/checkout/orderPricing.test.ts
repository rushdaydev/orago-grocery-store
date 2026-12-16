import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  AuthoritativeProductRecord,
  calculateAuthoritativeOrder,
  computeMidtransSignature,
  formatMidtransOrderId,
  mapMidtransPaymentStatus,
  parseMidtransOrderId,
  verifyMidtransSignature,
} from './orderPricing';

const SAMPLE_PRODUCTS: AuthoritativeProductRecord[] = [
  {
    id: 1,
    name: 'Fresh Organic Fuji Apples',
    slug: 'fresh-organic-fuji-apples',
    selling_price: 39000,
    image_urls: ['https://example.com/apples.svg'],
    published_at: '2026-12-16T00:00:00.000Z',
  },
  {
    id: 2,
    name: 'Organic Whole Milk',
    slug: 'organic-whole-milk',
    selling_price: 32000,
    image_urls: ['https://example.com/milk.svg'],
    published_at: '2026-12-16T00:00:00.000Z',
  },
  {
    id: 3,
    name: 'Unpublished Draft Item',
    slug: 'draft-item',
    selling_price: 10000,
    image_urls: [],
    published_at: null,
  },
];

describe('calculateAuthoritativeOrder', () => {
  it('computes totals strictly from DB selling_price and aggregates duplicate product IDs', () => {
    const result = calculateAuthoritativeOrder(
      [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 1 },
        { productId: 1, quantity: 1 },
      ],
      SAMPLE_PRODUCTS
    );

    assert.equal(result.error, null);
    assert.ok(result.data);
    assert.equal(result.data.totalOrderAmount, 39000 * 3 + 32000);
    assert.equal(result.data.items.length, 2);
    assert.deepEqual(result.data.items[0], {
      productId: 1,
      productName: 'Fresh Organic Fuji Apples',
      slug: 'fresh-organic-fuji-apples',
      imageUrl: 'https://example.com/apples.svg',
      quantity: 3,
      price: 39000,
    });
  });

  it('rejects missing or unpublished products', () => {
    const missing = calculateAuthoritativeOrder(
      [{ productId: 999, quantity: 1 }],
      SAMPLE_PRODUCTS
    );
    assert.equal(missing.data, null);
    assert.match(missing.error ?? '', /999/);

    const unpublished = calculateAuthoritativeOrder(
      [{ productId: 3, quantity: 1 }],
      SAMPLE_PRODUCTS
    );
    assert.equal(unpublished.data, null);
    assert.match(unpublished.error ?? '', /3/);
  });
});

describe('Midtrans order ID helpers', () => {
  it('formats and parses ORAGO order IDs', () => {
    const formatted = formatMidtransOrderId(42);
    assert.equal(formatted, 'ORAGO-42');
    assert.equal(parseMidtransOrderId(formatted), 42);
    assert.equal(parseMidtransOrderId('42'), 42);
  });

  it('rejects malformed order IDs', () => {
    assert.equal(parseMidtransOrderId('ORAGO-0'), null);
    assert.equal(parseMidtransOrderId('ORAGO-abc'), null);
    assert.equal(parseMidtransOrderId('OTHER-42'), null);
  });
});

describe('verifyMidtransSignature', () => {
  it('accepts a valid SHA-512 signature and rejects tampered payloads', () => {
    const serverKey = 'SB-Mid-server-secret-test';
    const validSignature = computeMidtransSignature({
      orderId: 'ORAGO-42',
      statusCode: '200',
      grossAmount: '110000.00',
      serverKey,
    });

    assert.equal(
      verifyMidtransSignature({
        orderId: 'ORAGO-42',
        statusCode: '200',
        grossAmount: '110000.00',
        serverKey,
        signatureKey: validSignature,
      }),
      true
    );

    assert.equal(
      verifyMidtransSignature({
        orderId: 'ORAGO-42',
        statusCode: '200',
        grossAmount: '1000.00',
        serverKey,
        signatureKey: validSignature,
      }),
      false
    );

    assert.equal(
      verifyMidtransSignature({
        orderId: 'ORAGO-42',
        statusCode: '200',
        grossAmount: '110000.00',
        serverKey,
        signatureKey: 'deadbeef',
      }),
      false
    );
  });
});

describe('mapMidtransPaymentStatus', () => {
  it('maps Midtrans transaction and fraud statuses accurately', () => {
    assert.equal(mapMidtransPaymentStatus('settlement'), 'PAID');
    assert.equal(mapMidtransPaymentStatus('capture', 'accept'), 'PAID');
    assert.equal(mapMidtransPaymentStatus('capture', 'challenge'), 'UNPAID');
    assert.equal(mapMidtransPaymentStatus('capture', 'deny'), 'CANCELED');
    assert.equal(mapMidtransPaymentStatus('pending'), 'UNPAID');
    assert.equal(mapMidtransPaymentStatus('expire'), 'EXPIRED');
    assert.equal(mapMidtransPaymentStatus('cancel'), 'CANCELED');
    assert.equal(mapMidtransPaymentStatus('deny'), 'CANCELED');
  });
});
