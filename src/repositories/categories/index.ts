import { createSupabasePublicClient } from '@/lib/supabase/public';

import { Categories, getCategoriesResponse } from './types';

export const getCategories = async (): Promise<getCategoriesResponse> => {
  const supabase = createSupabasePublicClient();

  const { data, error } = await supabase
    .from('categories')
    .select(
      'id, name, color, slug, icon_url, created_at, updated_at, published_at, product_categories(product_id)'
    )
    .not('published_at', 'is', null)
    .order('id', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const mapped: Categories[] = (data ?? []).map((row) => ({
    id: row.id,
    attributes: {
      name: row.name,
      color: row.color ?? '',
      slug: row.slug,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      publishedAt: row.published_at ?? '',
      icon: {
        data: {
          id: row.id,
          attributes: {
            name: row.name,
            url: row.icon_url ?? '',
          },
        },
      },
      products: {
        data: (row.product_categories ?? []).map((pc) => ({
          id: pc.product_id,
        })),
      },
    },
  }));

  return { data: mapped };
};
