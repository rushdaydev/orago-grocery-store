import '@/assets/styles/globals.css';
import 'nprogress/nprogress.css';
import fraunces from '@/assets/fonts/fraunces';
import plusJakartaSans from '@/assets/fonts/plusJakartaSans';
import Providers from '@/components/parts/Providers';
import { Toaster } from '@/components/ui/toaster';
import generateMetadata from '@/lib/metadata';
import { cn } from '@/lib/utils';

export const metadata = generateMetadata();

export default function RootLayout({ children }: React.PropsWithChildren) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          'bg-background font-sans text-foreground antialiased',
          fraunces.variable,
          plusJakartaSans.variable
        )}
      >
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
