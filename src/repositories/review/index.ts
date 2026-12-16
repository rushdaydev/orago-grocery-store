import { createSupabasePublicClient } from '@/lib/supabase/public';

import { ProductReviewResponse, Ratings } from './types';

export const getReviews = async (
  productId: number,
  limitNumber: number
): Promise<ProductReviewResponse> => {
  const supabase = createSupabasePublicClient();

  const { data, error, count } = await supabase
    .from('ratings')
    .select('id, value, comment, created_at, user_id, profiles(full_name)', {
      count: 'exact',
    })
    .eq('product_id', productId)
    .order('created_at', { ascending: false })
    .range(0, Math.max(0, limitNumber - 1));

  if (error) {
    throw new Error(error.message);
  }

  const mapped: Ratings[] = (data ?? []).map((row) => ({
    id: row.id,
    attributes: {
      value: row.value,
      comment: row.comment ?? '',
      createdAt: row.created_at,
      users_permissions_user: {
        data: {
          id: row.user_id,
          attributes: {
            fullName: row.profiles?.full_name ?? 'Customer',
          },
        },
      },
    },
  }));

  return {
    data: mapped,
    meta: {
      pagination: {
        start: 0,
        limit: limitNumber,
        total: count ?? mapped.length,
      },
    },
  };
};
