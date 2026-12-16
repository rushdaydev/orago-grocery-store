import { createSupabaseBrowserClient } from '@/lib/supabase/client';

import { AddressPayload } from './types';

export const addAddress = async (payload: AddressPayload) => {
  const supabase = createSupabaseBrowserClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('You must be signed in to save an address.');
  }

  const { data, error } = await supabase
    .from('addresses')
    .upsert(
      {
        user_id: user.id,
        first_name: payload.firstName,
        last_name: payload.lastName,
        address: payload.address,
        city: payload.city,
        state: payload.state,
        zip: payload.zip,
        email: payload.email,
        phone: payload.phone,
      },
      { onConflict: 'user_id' }
    )
    .select('id')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};
