'use client';
import { useEffect } from 'react';

import { PiWarningCircle } from 'react-icons/pi';

import CheckoutComponent from '@/components/parts/Checkout/CheckoutComponent';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  clientKey,
  isMidtransConfigured,
  snapUrl,
} from '@/lib/constants/midtrans';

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
    <section className="container py-5">
      <Alert className="mb-5" variant="destructive">
        <PiWarningCircle className="h-5 w-5" />
        <AlertTitle>Heads up!</AlertTitle>
        <AlertDescription>
          <span>
            This is a demo storefront. Choose{' '}
            <strong>Simulated Instant Checkout</strong> for an instant demo
            order with no real charge, or <strong>Midtrans Sandbox</strong> to
            test the payment gateway simulator.
            <br />
          </span>
          {isMidtransConfigured && (
            <a
              href="https://simulator.sandbox.midtrans.com/"
              target="_blank"
              rel="noreferrer"
              className="hover:text-red-800 mt-10"
            >
              <Button variant="link" size="sm">
                Click here to open the Midtrans simulator
              </Button>
            </a>
          )}
        </AlertDescription>
      </Alert>
      <CheckoutComponent />
    </section>
  );
};

export default Checkout;
