import { createSupabaseBrowserClient } from '@/lib/supabase/client';

import {
  CartItem,
  CartItemSummary,
  CartPayload,
  UpdateCartPayload,
} from './types';

function getFirstImageUrl(imageUrls: unknown): string {
  if (!Array.isArray(imageUrls)) return '/images/banner-2.webp';
  const first = imageUrls.find(
    (item): item is string => typeof item === 'string' && item.length > 0
  );
  return first ?? '/images/banner-2.webp';
}

export const findCartItem = async (
  userId: string,
  productId: number
): Promise<CartItem | null> => {
  if (!userId) return null;

  const supabase = createSupabaseBrowserClient();

  const { data, error } = await supabase
    .from('user_carts')
    .select('id, quantity, amount, user_id, product_id')
    .eq('user_id', userId)
    .eq('product_id', productId)
    .maybeSingle();

  if (error || !data) return null;

  return {
    id: data.id,
    attributes: {
      quantity: data.quantity,
      amount: Number(data.amount),
      userId: data.user_id,
      productId: data.product_id,
    },
  };
};

export const updateCart = async (payload: UpdateCartPayload) => {
  const supabase = createSupabaseBrowserClient();

  const { data, error } = await supabase
    .from('user_carts')
    .update({
      quantity: payload.quantity,
      amount: payload.amount,
    })
    .eq('id', payload.cartId)
    .select('id')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const addToCart = async (payload: CartPayload) => {
  const supabase = createSupabaseBrowserClient();

  const existingItem = await findCartItem(payload.userId, payload.productId);

  if (existingItem) {
    return updateCart({
      cartId: existingItem.id,
      quantity: existingItem.attributes.quantity + payload.quantity,
      amount: existingItem.attributes.amount + payload.amount,
    });
  }

  const { data, error } = await supabase
    .from('user_carts')
    .insert({
      user_id: payload.userId,
      product_id: payload.productId,
      quantity: payload.quantity,
      amount: payload.amount,
    })
    .select('id')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const getCartItems = async (
  userId: string | undefined
): Promise<CartItemSummary[]> => {
  if (!userId) return [];

  const supabase = createSupabaseBrowserClient();

  const { data, error } = await supabase
    .from('user_carts')
    .select(
      'id, quantity, amount, product_id, products(id, name, slug, selling_price, mrp, image_urls)'
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? [])
    .filter((row) => row.products !== null)
    .map((row) => {
      const product = row.products!;
      return {
        id: row.id,
        name: product.name,
        slug: product.slug,
        quantity: row.quantity,
        amount: Number(row.amount),
        product: product.id,
        sellingPrice: Number(product.selling_price),
        actualPrice: Number(product.mrp),
        image: getFirstImageUrl(product.image_urls),
      };
    });
};

export const removeCartItem = async (cartId: number) => {
  const supabase = createSupabaseBrowserClient();

  const { error } = await supabase
    .from('user_carts')
    .delete()
    .eq('id', cartId);

  if (error) {
    throw new Error(error.message);
  }

  return { id: cartId };
};
