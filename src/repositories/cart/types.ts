import { Product } from '@/repositories/products/types';

export type CartPayload = {
  quantity: number;
  amount: number;
  productId: number;
  userId: string;
};

export type UpdateCartPayload = {
  cartId: number;
  quantity: number;
  amount: number;
};

export type CartItems = {
  id: number;
  attributes: {
    quantity: number;
    amount: number;
    product: {
      data: Product;
    };
  };
};

export type CartItem = {
  id: number;
  attributes: {
    quantity: number;
    amount: number;
    userId: string;
    productId: number;
  };
};

export type CartItemSummary = {
  id: number;
  name: string;
  slug: string;
  quantity: number;
  amount: number;
  product: number;
  sellingPrice: number;
  actualPrice: number;
  image: string;
};
