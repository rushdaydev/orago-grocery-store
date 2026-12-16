import { Product, RichTextBlock } from '@/repositories/products/types';
import { ProductImage } from '@/types/image';

export type SaveProductPayload = {
  userId: string | undefined;
  productId: number;
};

export type SavedProduct = {
  id: number;
  product: Omit<Product['attributes'], 'id' | 'image' | 'categories' | 'ratings' | 'additionalDescription'> & {
    id: number;
    additionalDescription: RichTextBlock[];
    image: ProductImage['data'][0]['attributes'][];
    fullProduct: Product;
    categories: {
      id: number;
      name: string;
      slug: string;
    }[];
  };
};

export type GetSavedProductsResponse = {
  id: string;
  saves: SavedProduct[];
};
