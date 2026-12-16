export const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '';
export const snapUrl =
  process.env.NEXT_PUBLIC_MIDTRANS_SNAP_URL ||
  'https://app.sandbox.midtrans.com/snap/snap.js';
export const isMidtransConfigured = Boolean(clientKey);
