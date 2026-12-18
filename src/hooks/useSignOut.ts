'use client';

import { useCallback } from 'react';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/context/useAuth';

/**
 * Signs the user out, clears user-scoped React Query caches, and redirects to login.
 */
export function useSignOut() {
  const { signOut } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  return useCallback(async () => {
    await signOut();
    queryClient.removeQueries({ queryKey: ['cart-items'] });
    queryClient.removeQueries({ queryKey: ['saved-product'] });
    router.replace('/login');
    router.refresh();
  }, [signOut, queryClient, router]);
}
