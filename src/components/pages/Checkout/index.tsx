'use client';
import { useEffect } from 'react';

import { PiInfo, PiLockSimple } from 'react-icons/pi';

import CheckoutComponent from '@/components/parts/Checkout/CheckoutComponent';
import {
  clientKey,
  isMidtransConfigured,
  snapUrl,
} from '@/lib/constants/midtrans';

const steps = [
  { step: 1, label: 'Shipping', active: true },
  { step: 2, label: 'Payment', active: true },
  { step: 3, label: 'Confirmation', active: false },
];

const Checkout = () => {
  useEffect(() => {
    if (!isMidtransConfigured) return;

    const script = document.createElement('script');

    script.src = snapUrl;
    script.setAttribute('data-client-key', clientKey);
    script.async = true;

    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  return (
    <section className="container py-8 lg:py-10">
      <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <PiLockSimple className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Secure Checkout</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-foreground lg:text-4xl">
            Complete Your Harvest Order
          </h1>
        </div>

        <ol className="flex flex-wrap items-center gap-3 text-xs font-semibold md:pb-1">
          {steps.map((item, idx) => (
            <li key={item.step} className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full ${
                  item.active
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-border bg-card text-muted-foreground'
                }`}
              >
                {item.step}
              </span>
              <span
                className={
                  item.active ? 'text-foreground' : 'text-muted-foreground'
                }
              >
                {item.label}
              </span>
              {idx < steps.length - 1 && (
                <span className="text-border" aria-hidden="true">
                  /
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>

      <div className="mb-6 flex items-start gap-3 rounded-xl border border-primary/20 bg-primary-soft/70 p-4 text-sm text-primary">
        <PiInfo className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div className="space-y-1">
          <p>
            This is a demo storefront. Choose{' '}
            <strong>Simulated Instant Checkout</strong> for an instant demo
            order with no real charge, or <strong>Midtrans Sandbox</strong> to
            test Indonesian virtual accounts, QRIS, and cards.
          </p>
          {isMidtransConfigured && (
            <a
              href="https://simulator.sandbox.midtrans.com/"
              target="_blank"
              rel="noreferrer"
              className="inline-block text-xs font-semibold underline hover:text-hard-primary"
            >
              Open Midtrans Sandbox Payment Simulator →
            </a>
          )}
        </div>
      </div>

      <CheckoutComponent />
    </section>
  );
};

export default Checkout;
