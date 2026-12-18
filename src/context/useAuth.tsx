'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import type { User } from '@supabase/supabase-js';

import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  username: string;
  picture: string;
  provider: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  refreshSession: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  refreshSession: async () => {},
  signOut: async () => {},
});

async function buildAuthUser(authUser: User | null): Promise<AuthUser | null> {
  if (!authUser) return null;

  const supabase = createSupabaseBrowserClient();
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, username, avatar_url')
    .eq('id', authUser.id)
    .maybeSingle();

  const metadata = authUser.user_metadata ?? {};
  const fallbackName =
    (typeof metadata.full_name === 'string' && metadata.full_name) ||
    (typeof metadata.name === 'string' && metadata.name) ||
    authUser.email?.split('@')[0] ||
    '';

  const rawProvider =
    typeof authUser.app_metadata?.provider === 'string'
      ? authUser.app_metadata.provider
      : 'email';

  return {
    id: authUser.id,
    email: authUser.email ?? '',
    name: profile?.full_name || fallbackName,
    username:
      profile?.username ||
      (typeof metadata.username === 'string' ? metadata.username : ''),
    picture:
      profile?.avatar_url ||
      (typeof metadata.avatar_url === 'string' ? metadata.avatar_url : '') ||
      (typeof metadata.picture === 'string' ? metadata.picture : ''),
    provider: rawProvider,
  };
}

export const AuthProvider = ({ children }: React.PropsWithChildren) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser();

    const mappedUser = await buildAuthUser(currentUser);
    setUser(mappedUser);
    setIsLoading(false);
  }, []);

  const signOut = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setUser(null);
  }, []);

  useEffect(() => {
    let isMounted = true;
    const supabase = createSupabaseBrowserClient();

    // Rely on onAuthStateChange (fires INITIAL_SESSION immediately) to avoid duplicate profile fetches.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!isMounted) return;
      const mappedUser = await buildAuthUser(session?.user ?? null);
      if (!isMounted) return;
      setUser(mappedUser);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        refreshSession,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
