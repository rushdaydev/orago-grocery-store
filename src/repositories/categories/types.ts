import { Image } from '@/types/image';
import { SuccessResponseData } from '@/types/response';

export type Categories = {
  id: number;
  attributes: {
    name: string;
    color: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    publishedAt: string;
    icon: Image;
    products: {
      data: { id: number }[];
    };
  };
};

export type getCategoriesResponse = SuccessResponseData<Categories[]>;
