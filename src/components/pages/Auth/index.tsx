import dynamic from 'next/dynamic';

const SigninForm = dynamic(() => import('@/components/parts/Form/SigninForm'));
const SignupForm = dynamic(() => import('@/components/parts/Form/SignupForm'));
import { Link } from '@/components/parts/Link';
import LogoCompany from '@/components/parts/LogoCompany';

type AuthProps = {
  page: 'login' | 'register';
};

const Auth = ({ page }: AuthProps) => {
  return (
    <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border border-border bg-card shadow-editorial lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
        <LogoCompany background="dark" />

        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-soft">
            FARM TO TABLE · JAKARTA
          </p>
          <h2 className="font-serif text-4xl font-bold leading-tight text-primary-foreground">
            Organic harvests, picked at dawn.
          </h2>
          <p className="text-sm leading-relaxed text-primary-foreground/80">
            Direct from certified organic farms in Lembang, Cipanas &amp;
            Bedugul. Delivered cold-chain to your kitchen.
          </p>
        </div>

        <p className="text-xs text-primary-foreground/75">
          Same-day cold-chain delivery across Jakarta · Kemang, South Jakarta
        </p>
      </div>

      <div className="flex flex-col justify-between p-6 sm:p-10">
        <div>
          <LogoCompany className="mb-8 lg:hidden" />

          <div className="mb-6 space-y-1.5">
            <h1 className="font-serif text-3xl font-bold text-foreground">
              {page === 'login' ? 'Welcome back' : 'Create an account'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {page === 'login'
                ? 'Sign in to manage your basket, wishlist, and deliveries.'
                : 'Join Orago for fresh highland harvests delivered daily.'}
            </p>
          </div>

          {page === 'login' ? (
            <SigninForm buttonVariant="default" />
          ) : (
            <SignupForm buttonVariant="default" />
          )}
        </div>

        <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
          {page === 'login' ? (
            <p>
              Don&apos;t have an account?{' '}
              <Link
                href="/register"
                className="font-semibold text-primary hover:underline"
              >
                Sign up
              </Link>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-semibold text-primary hover:underline"
              >
                Sign in
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
