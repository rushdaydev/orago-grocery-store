import NewsletterForm from '@/components/parts/Form/NewsletterForm';
import { Link } from '@/components/parts/Link';
import LogoCompany from '@/components/parts/LogoCompany';
import SocialMediaGroup from '@/components/parts/SocialMediaGroup';
import { FooterLink } from '@/lib/constants/FooterLink';

const paymentMethods = [
  'QRIS',
  'Virtual Account',
  'GoPay',
  'Visa / Mastercard',
];

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 w-full bg-footer-charcoal text-primary-foreground">
      <div className="container grid grid-cols-1 gap-10 py-16 md:grid-cols-2 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4">
          <LogoCompany background="dark" />

          <p className="max-w-sm text-sm leading-relaxed text-footer-muted">
            Jakarta&apos;s modern farm-to-table organic grocer. Harvested at
            dawn from partner farms in Lembang, Cipanas &amp; Bedugul.
          </p>

          <div className="space-y-1 text-xs text-footer-muted/90">
            <p>Jl. Kemang Raya No. 48, South Jakarta 12730</p>
            <p>Daily, 07:00 – 21:00 WIB</p>
            <p>+62 21 719 4820 · hello@orago.market</p>
          </div>

          <SocialMediaGroup variant="dark" />
        </div>

        {FooterLink.map((group) => (
          <div key={group.name} className="flex flex-col gap-3 lg:col-span-2">
            <h3 className="text-sm font-semibold tracking-wide text-primary-foreground">
              {group.name}
            </h3>
            <ul className="flex flex-col gap-2.5">
              {group.links.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-footer-muted transition-colors hover:text-primary-foreground"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="flex flex-col gap-3 lg:col-span-4">
          <h3 className="font-serif text-lg font-semibold text-primary-foreground">
            Join the Weekly Harvest List
          </h3>
          <p className="text-sm leading-relaxed text-footer-muted">
            Early access to limited highland harvests, farm notes, and seasonal
            drops every Sunday.
          </p>
          <NewsletterForm variant="dark" />
        </div>
      </div>

      <div className="border-t border-footer-border">
        <div className="container flex flex-col items-center justify-between gap-4 py-6 sm:flex-row">
          <p className="text-xs text-footer-muted">
            &copy; {year} Orago Organic Grocer Jakarta. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {paymentMethods.map((method) => (
              <span
                key={method}
                className="rounded-md border border-footer-border bg-white/5 px-2.5 py-1 text-xs font-medium text-footer-muted"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
