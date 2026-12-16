'use client';
import { FC, useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';
import { RiLoader5Fill } from 'react-icons/ri';

import { createSupabaseBrowserClient } from '@/lib/supabase/client';

import CountDownView from './CountdownView';

type AuthProviderRedirectProps = {
  provider: string;
};

const AuthProviderRedirect: FC<AuthProviderRedirectProps> = () => {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    'loading'
  );
  const [text, setText] = useState('Checking authentication status...');

  const router = useRouter();

  useEffect(() => {
    const checkSession = async () => {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setText(
          'You have been successfully logged in. You will be redirected in a few seconds...'
        );
        setStatus('success');
      } else {
        setText('Please sign in to continue.');
        setStatus('error');
      }
    };

    checkSession();
  }, []);

  return (
    <div className="container flex flex-col justify-center items-center w-full">
      {status === 'loading' && (
        <RiLoader5Fill className="w-16 h-16 animate-spin text-primary" />
      )}

      {status === 'success' && (
        <CountDownView message={text} onEnd={() => router.push('/')} />
      )}

      {status === 'error' && (
        <CountDownView message={text} onEnd={() => router.push('/login')} />
      )}
    </div>
  );
};

export default AuthProviderRedirect;
