import { createSupabaseBrowserClient } from '@/lib/supabase/client';

import {
  Address,
  successGetUserInfoResponse,
  UpdateUserAvatarPayload,
  UpdateUserInformationPayload,
  UploadUserAvatarPayload,
} from './types';

const ALLOWED_AVATAR_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
]);
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

function getFileExtension(mimeType: string): string {
  switch (mimeType) {
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    default:
      return 'jpg';
  }
}

export const getUserInformation =
  async (): Promise<successGetUserInfoResponse | null> => {
    const supabase = createSupabaseBrowserClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    const [{ data: profile }, { data: addressRow }] = await Promise.all([
      supabase
        .from('profiles')
        .select('full_name, username, phone, avatar_url')
        .eq('id', user.id)
        .maybeSingle(),
      supabase
        .from('addresses')
        .select('id, first_name, last_name, address, city, state, zip, email, phone')
        .eq('user_id', user.id)
        .maybeSingle(),
    ]);

    const mappedAddress: Address | undefined = addressRow
      ? {
          id: addressRow.id,
          firstName: addressRow.first_name,
          lastName: addressRow.last_name,
          address: addressRow.address,
          city: addressRow.city,
          state: addressRow.state,
          zip: addressRow.zip,
          email: addressRow.email,
          phone: addressRow.phone,
        }
      : undefined;

    return {
      id: user.id,
      username: profile?.username ?? user.email?.split('@')[0] ?? '',
      email: user.email ?? '',
      confirmed: Boolean(user.email_confirmed_at),
      blocked: false,
      image: profile?.avatar_url ?? '',
      fullName: profile?.full_name ?? '',
      phone: profile?.phone ?? '',
      address: mappedAddress,
    };
  };

export const updateUserInformation = async (
  payload: UpdateUserInformationPayload
) => {
  const supabase = createSupabaseBrowserClient();

  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: payload.fullName,
      phone: payload.phone,
    })
    .eq('id', payload.id)
    .select('id, full_name, phone, avatar_url')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const updateUserAvatar = async (payload: UpdateUserAvatarPayload) => {
  const supabase = createSupabaseBrowserClient();

  const { error } = await supabase
    .from('profiles')
    .update({
      avatar_url: payload.image,
    })
    .eq('id', payload.id);

  if (error) {
    throw new Error(error.message);
  }

  return { image: payload.image };
};

export const uploadUserAvatar = async (payload: UploadUserAvatarPayload) => {
  if (!ALLOWED_AVATAR_MIME_TYPES.has(payload.file.type)) {
    throw new Error('Only PNG, JPEG, and WebP images are allowed.');
  }

  if (payload.file.size > MAX_AVATAR_BYTES) {
    throw new Error('Avatar image must be 2 MB or smaller.');
  }

  const supabase = createSupabaseBrowserClient();
  const ext = getFileExtension(payload.file.type);
  const filePath = `${payload.id}/avatar.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(filePath, payload.file, {
      upsert: true,
      contentType: payload.file.type,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from('avatars').getPublicUrl(filePath);

  const cacheBustedUrl = `${publicUrl}?t=${Date.now()}`;

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ avatar_url: cacheBustedUrl })
    .eq('id', payload.id);

  if (updateError) {
    throw new Error(updateError.message);
  }

  return { image: cacheBustedUrl };
};
