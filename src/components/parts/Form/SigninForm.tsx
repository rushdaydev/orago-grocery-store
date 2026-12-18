'use client';
import { useCallback } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { RiLoader5Fill } from 'react-icons/ri';
import { z } from 'zod';

import { Link } from '@/components/parts/Link';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/context/useAuth';
import { signInValidation } from '@/lib/validation';
import { login } from '@/repositories/auth';

import GoogleAuthButton from './GoogleAuthButton';
import { AuthFormProps } from './type';

const SigninForm = ({ buttonVariant, rounded }: AuthFormProps) => {
  const { toast } = useToast();

  const router = useRouter();

  const queryClient = useQueryClient();

  const { refreshSession } = useAuth();

  const form = useForm<z.infer<typeof signInValidation>>({
    resolver: zodResolver(signInValidation),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: async () => {
      await refreshSession();

      toast({
        title: 'Success',
        description: 'Login Successfully',
      });

      queryClient.invalidateQueries({
        queryKey: ['cart-items'],
      });

      queryClient.refetchQueries({
        queryKey: ['cart-items'],
      });

      router.replace('/account/dashboard');
      router.refresh();
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to sign in.',
        variant: 'destructive',
      });
    },
  });

  const { isPending: isSigningIn } = loginMutation;

  const demoEmail = process.env.NEXT_PUBLIC_DEMO_EMAIL;
  const demoPassword = process.env.NEXT_PUBLIC_DEMO_PASSWORD;
  const hasDemoAccount = Boolean(demoEmail && demoPassword);

  const onSubmit = useCallback(
    (values: z.infer<typeof signInValidation>) => {
      loginMutation.mutate(values);
    },
    [loginMutation]
  );

  const handleDemoSignIn = useCallback(() => {
    if (!demoEmail || !demoPassword) return;
    loginMutation.mutate({ email: demoEmail, password: demoPassword });
  }, [demoEmail, demoPassword, loginMutation]);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-5"
      >
        {hasDemoAccount && (
          <div className="rounded-xl border border-primary/20 bg-primary-soft/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Demo Mode
              </span>
              <span className="text-xs text-muted-foreground">
                Instant portfolio login
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Explore cart, wishlist, and simulated checkout with one click.
            </p>
            <Button
              type="button"
              variant="soft"
              size="sm"
              disabled={isSigningIn}
              onClick={handleDemoSignIn}
              className="mt-3 w-full rounded-full border border-primary/25 font-semibold"
            >
              Sign in as Demo Shopper
            </Button>
          </div>
        )}

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="example@mail.com"
                  className="rounded-lg focus-visible:ring-ring"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <PasswordInput
                  placeholder="********"
                  className="rounded-lg focus-visible:ring-ring"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-primary hover:text-hard-primary hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          className={`w-full rounded-lg ${rounded ? 'rounded-full' : ''}`}
          disabled={isSigningIn}
          variant={buttonVariant}
        >
          {isSigningIn ? (
            <div className="flex justify-center items-center gap-2">
              <RiLoader5Fill className="h-4 w-4 animate-spin" />
              Signing in
            </div>
          ) : (
            <span className="uppercase font-medium tracking-wide">Sign in</span>
          )}
        </Button>

        <Separator />

        <GoogleAuthButton />
      </form>
    </Form>
  );
};

export default SigninForm;
