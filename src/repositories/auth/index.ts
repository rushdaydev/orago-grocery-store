import { createSupabaseBrowserClient } from '@/lib/supabase/client';

import {
  AuthResponse,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  ForgotPasswordResponse,
  ResetPasswordPayload,
  SignInPayload,
  SignUpPayload,
} from './types';

function mapAuthUser(
  user: {
    id: string;
    email?: string;
    user_metadata?: Record<string, unknown>;
    app_metadata?: Record<string, unknown>;
  },
  accessToken: string,
  requiresEmailConfirmation = false
): AuthResponse {
  const metadata = user.user_metadata ?? {};
  const fullName =
    (typeof metadata.full_name === 'string' && metadata.full_name) ||
    (typeof metadata.name === 'string' && metadata.name) ||
    '';
  const username =
    (typeof metadata.username === 'string' && metadata.username) ||
    user.email?.split('@')[0] ||
    '';
  const image =
    (typeof metadata.avatar_url === 'string' && metadata.avatar_url) || '';
  const provider =
    typeof user.app_metadata?.provider === 'string'
      ? user.app_metadata.provider
      : 'email';

  return {
    jwt: accessToken,
    requiresEmailConfirmation,
    user: {
      id: user.id,
      username,
      fullName,
      email: user.email ?? '',
      image,
      provider,
    },
  };
}

export const register = async ({
  fullName,
  username,
  email,
  password,
}: SignUpPayload): Promise<AuthResponse> => {
  const supabase = createSupabaseBrowserClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        username,
      },
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  });

  if (error || !data.user) {
    throw new Error(error?.message ?? 'Failed to create account.');
  }

  return mapAuthUser(
    data.user,
    data.session?.access_token ?? '',
    !data.session
  );
};

export const login = async ({
  email,
  password,
}: SignInPayload): Promise<AuthResponse> => {
  const supabase = createSupabaseBrowserClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user || !data.session) {
    throw new Error(error?.message ?? 'Invalid email or password.');
  }

  return mapAuthUser(data.user, data.session.access_token);
};

export const signInWithGoogle = async () => {
  const supabase = createSupabaseBrowserClient();

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  });

  if (error) {
    throw new Error(error.message);
  }
};

export const changePassword = async (
  payload: ChangePasswordPayload
): Promise<AuthResponse> => {
  const supabase = createSupabaseBrowserClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user || !user.email) {
    throw new Error('You must be signed in to change your password.');
  }

  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: payload.currentPassword,
  });

  if (verifyError) {
    throw new Error('Current password is incorrect.');
  }

  const { data: updatedData, error: updateError } =
    await supabase.auth.updateUser({
      password: payload.password,
    });

  if (updateError || !updatedData.user) {
    throw new Error(updateError?.message ?? 'Failed to update password.');
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  return mapAuthUser(updatedData.user, session?.access_token ?? '');
};

export const forgotPassword = async (
  payload: ForgotPasswordPayload
): Promise<ForgotPasswordResponse> => {
  const supabase = createSupabaseBrowserClient();

  const { error } = await supabase.auth.resetPasswordForEmail(payload.email, {
    redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
  });

  if (error) {
    throw new Error(error.message);
  }

  return { ok: true };
};

export const resetPassword = async (payload: ResetPasswordPayload) => {
  const supabase = createSupabaseBrowserClient();

  const { data, error } = await supabase.auth.updateUser({
    password: payload.password,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};
