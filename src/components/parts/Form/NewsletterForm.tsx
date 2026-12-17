'use client';
import { FormEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

type NewsletterFormProps = {
  variant?: 'light' | 'dark';
};

const NewsletterForm = ({ variant = 'light' }: NewsletterFormProps) => {
  const [email, setEmail] = useState('');
  const { toast } = useToast();

  const handleSubscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim() || !email.includes('@')) {
      toast({
        variant: 'destructive',
        title: 'Invalid email',
        description: 'Please enter a valid email address.',
      });
      return;
    }

    toast({
      title: 'Welcome to the Weekly Harvest List',
      description: 'You will receive seasonal drops and farm notes every Sunday.',
    });
    setEmail('');
  };

  return (
    <form
      onSubmit={handleSubscribe}
      className="flex w-full items-center gap-2"
    >
      <Input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        aria-label="Email address for Weekly Harvest List"
        className={cn(
          'h-11 rounded-full px-4',
          variant === 'dark'
            ? 'border-footer-border bg-white/10 text-primary-foreground placeholder:text-footer-muted/70'
            : 'bg-card'
        )}
      />
      <Button
        variant={variant === 'dark' ? 'accent' : 'default'}
        className="h-11 shrink-0 rounded-full px-6"
        type="submit"
      >
        Join
      </Button>
    </form>
  );
};

export default NewsletterForm;
