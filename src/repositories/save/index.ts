import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { RichTextBlock } from '@/repositories/products/types';

import {
  GetSavedProductsResponse,
  SavedProduct,
  SaveProductPayload,
} from './type';

function extractImageUrls(imageUrls: unknown): string[] {
  if (!Array.isArray(imageUrls)) return ['/images/banner-2.webp'];
  const urls = imageUrls.filter(
    (item): item is string => typeof item === 'string' && item.length > 0
  );
  return urls.length > 0 ? urls : ['/images/banner-2.webp'];
}

export const saveProduct = async (payload: SaveProductPayload) => {
  if (!payload.userId) return null;

  const supabase = createSupabaseBrowserClient();

  const { data, error } = await supabase
    .from('saves')
    .upsert(
      {
        user_id: payload.userId,
        product_id: payload.productId,
      },
      { onConflict: 'user_id,product_id' }
    )
    .select('id')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const getSavedProducts =
  async (): Promise<GetSavedProductsResponse | null> => {
    const supabase = createSupabaseBrowserClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    const { data, error } = await supabase
      .from('saves')
      .select(
        'id, product_id, products(id, name, description, mrp, selling_price, item_quantity_type, average_rating, total_selling, slug, created_at, updated_at, published_at, image_urls, type, color, additional_description, product_categories(categories(id, name, color, slug, icon_url, created_at, updated_at, published_at)))'
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    const saves: SavedProduct[] = (data ?? [])
      .filter((row) => row.products !== null)
      .map((row) => {
        const p = row.products!;
        const urls = extractImageUrls(p.image_urls);
        const categoriesRaw = (p.product_categories ?? [])
          .map((pc) => pc.categories)
          .filter((cat): cat is NonNullable<typeof cat> => cat !== null);

        const mappedCategories =
          categoriesRaw.length > 0
            ? categoriesRaw.map((cat) => ({
                id: cat.id,
                name: cat.name,
                slug: cat.slug,
              }))
            : [{ id: 0, name: 'General', slug: 'shop' }];

        const imageList = urls.map((url) => ({
          name: p.name,
          url,
          formats: {
            thumbnail: {
              url,
            },
          },
        }));

        const additionalDescription = Array.isArray(p.additional_description)
          ? (p.additional_description as RichTextBlock[])
          : [];

        return {
          id: row.id,
          product: {
            id: p.id,
            name: p.name,
            description: p.description ?? '',
            mrp: Number(p.mrp),
            sellingPrice: Number(p.selling_price),
            itemQuantityType: p.item_quantity_type ?? '',
            averageRating: Number(p.average_rating),
            totalSelling: p.total_selling,
            slug: p.slug,
            createdAt: p.created_at,
            updatedAt: p.updated_at,
            publishedAt: p.published_at ?? '',
            type: p.type,
            color: p.color ?? '',
            additionalDescription,
            image: imageList,
            categories: mappedCategories,
            fullProduct: {
              id: p.id,
              attributes: {
                name: p.name,
                description: p.description ?? '',
                mrp: Number(p.mrp),
                sellingPrice: Number(p.selling_price),
                itemQuantityType: p.item_quantity_type ?? '',
                averageRating: Number(p.average_rating),
                totalSelling: p.total_selling,
                slug: p.slug,
                createdAt: p.created_at,
                updatedAt: p.updated_at,
                publishedAt: p.published_at ?? '',
                type: p.type,
                color: p.color ?? '',
                additionalDescription,
                image: {
                  data: imageList.map((img, idx) => ({
                    id: idx + 1,
                    attributes: img,
                  })),
                },
                categories: {
                  data: (categoriesRaw.length > 0
                    ? categoriesRaw
                    : [
                        {
                          id: 0,
                          name: 'General',
                          color: '',
                          slug: 'shop',
                          icon_url: '',
                          created_at: p.created_at,
                          updated_at: p.updated_at,
                          published_at: p.published_at ?? '',
                        },
                      ]
                  ).map((cat) => ({
                    id: cat.id,
                    attributes: {
                      name: cat.name,
                      color: cat.color ?? '',
                      slug: cat.slug,
                      createdAt: cat.created_at,
                      updatedAt: cat.updated_at,
                      publishedAt: cat.published_at ?? '',
                      icon: {
                        data: {
                          id: cat.id,
                          attributes: {
                            name: cat.name,
                            url: cat.icon_url ?? '',
                          },
                        },
                      },
                      products: {
                        data: [],
                      },
                    },
                  })),
                },
                ratings: {
                  data: [],
                },
              },
            },
          },
        };
      });

    return {
      id: user.id,
      saves,
    };
  };

export const removeSavedProduct = async (id: number | undefined) => {
  if (!id) return null;

  const supabase = createSupabaseBrowserClient();

  const { error } = await supabase.from('saves').delete().eq('id', id);

  if (error) {
    throw new Error(error.message);
  }

  return { id };
};
