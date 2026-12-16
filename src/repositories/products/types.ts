import { Categories } from '@/repositories/categories/types';
import { Ratings } from '@/repositories/review/types';
import { ProductImage } from '@/types/image';
import { Meta } from '@/types/pagination';
import { SuccessResponseData } from '@/types/response';

export type RichTextChild = {
  type?: string;
  text?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  code?: boolean;
  children?: RichTextChild[];
};

export type RichTextBlock = {
  type: string;
  level?: number;
  format?: 'ordered' | 'unordered';
  children?: RichTextChild[];
};

export type Product = {
  id: number;
  attributes: {
    name: string;
    description: string;
    mrp: number;
    sellingPrice: number;
    itemQuantityType: string;
    averageRating: number;
    totalSelling: number;
    slug: string;
    createdAt: string;
    updatedAt: string;
    publishedAt: string;
    image: ProductImage;
    type: string;
    color: string;
    additionalDescription: RichTextBlock[];
    categories: {
      data: Categories[];
    };
    ratings: {
      data: Ratings[];
    };
  };
};

export type getProductsResponse = SuccessResponseData<Product[]> & {
  meta: Meta;
};

export type getProductDetailResponse = SuccessResponseData<Product[]>;
