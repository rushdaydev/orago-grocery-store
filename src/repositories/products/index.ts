import { FilterType } from '@/context/types';
import { createSupabasePublicClient } from '@/lib/supabase/public';
import { Categories } from '@/repositories/categories/types';
import { Ratings } from '@/repositories/review/types';

import {
  getProductDetailResponse,
  getProductsResponse,
  Product,
  RichTextBlock,
} from './types';

type RawCategoryJoin = {
  categories: {
    id: number;
    name: string;
    color: string | null;
    slug: string;
    icon_url: string | null;
    created_at: string;
    updated_at: string;
    published_at: string | null;
  } | null;
};

type RawRatingJoin = {
  id: number;
  value: number;
  comment: string | null;
  created_at: string;
  user_id: string;
  profiles: {
    full_name: string;
  } | null;
};

type RawProductRow = {
  id: number;
  name: string;
  description: string | null;
  mrp: number;
  selling_price: number;
  item_quantity_type: string | null;
  average_rating: number;
  total_selling: number;
  slug: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  image_urls: unknown;
  type: string;
  color: string | null;
  additional_description: unknown;
  product_categories?: RawCategoryJoin[];
  ratings?: RawRatingJoin[];
};

const PRODUCT_BASE_FIELDS =
  'id, name, description, mrp, selling_price, item_quantity_type, average_rating, total_selling, slug, created_at, updated_at, published_at, image_urls, type, color, additional_description';

const PRODUCT_RELATIONS =
  'product_categories(categories(id, name, color, slug, icon_url, created_at, updated_at, published_at)), ratings(id, value, comment, created_at, user_id, profiles(full_name))';

const PRODUCT_LIST_RELATIONS =
  'product_categories(categories(id, name, color, slug, icon_url, created_at, updated_at, published_at))';

const PRODUCT_LIST_INNER_CATEGORY_RELATIONS =
  'product_categories!inner(categories!inner(id, name, color, slug, icon_url, created_at, updated_at, published_at))';

function extractImageUrls(imageUrls: unknown): string[] {
  if (!Array.isArray(imageUrls)) return ['/images/banner-2.webp'];
  const urls = imageUrls.filter(
    (item): item is string => typeof item === 'string' && item.length > 0
  );
  return urls.length > 0 ? urls : ['/images/banner-2.webp'];
}

function mapProductRowToDto(row: RawProductRow): Product {
  const urls = extractImageUrls(row.image_urls);

  const mappedCategories: Categories[] = (row.product_categories ?? [])
    .map((entry) => entry.categories)
    .filter(
      (cat): cat is NonNullable<RawCategoryJoin['categories']> => cat !== null
    )
    .map((cat) => ({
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
    }));

  if (mappedCategories.length === 0) {
    mappedCategories.push({
      id: 0,
      attributes: {
        name: 'General',
        color: '',
        slug: 'shop',
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        publishedAt: row.published_at ?? '',
        icon: {
          data: {
            id: 0,
            attributes: {
              name: 'General',
              url: '',
            },
          },
        },
        products: {
          data: [],
        },
      },
    });
  }

  const mappedRatings: Ratings[] = (row.ratings ?? []).map((rating) => ({
    id: rating.id,
    attributes: {
      value: rating.value,
      comment: rating.comment ?? '',
      createdAt: rating.created_at,
      users_permissions_user: {
        data: {
          id: rating.user_id,
          attributes: {
            fullName: rating.profiles?.full_name ?? 'Customer',
          },
        },
      },
    },
  }));

  const additionalDescription = Array.isArray(row.additional_description)
    ? (row.additional_description as RichTextBlock[])
    : [];

  return {
    id: row.id,
    attributes: {
      name: row.name,
      description: row.description ?? '',
      mrp: Number(row.mrp),
      sellingPrice: Number(row.selling_price),
      itemQuantityType: row.item_quantity_type ?? '',
      averageRating: Number(row.average_rating),
      totalSelling: row.total_selling,
      slug: row.slug,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      publishedAt: row.published_at ?? '',
      image: {
        data: urls.map((url, idx) => ({
          id: idx + 1,
          attributes: {
            name: row.name,
            url,
            formats: {
              thumbnail: {
                url,
              },
            },
          },
        })),
      },
      type: row.type,
      color: row.color ?? '',
      additionalDescription,
      categories: {
        data: mappedCategories,
      },
      ratings: {
        data: mappedRatings,
      },
    },
  };
}

export const getProducts = async (
  filters?: FilterType
): Promise<getProductsResponse> => {
  const supabase = createSupabasePublicClient();
  const queryFilters = filters?.filters;
  const categorySlug = queryFilters?.categories?.slug?.$eq;
  const selectClause = categorySlug
    ? `${PRODUCT_BASE_FIELDS}, ${PRODUCT_LIST_INNER_CATEGORY_RELATIONS}`
    : `${PRODUCT_BASE_FIELDS}, ${PRODUCT_LIST_RELATIONS}`;

  let query = supabase
    .from('products')
    .select(selectClause, { count: 'exact' })
    .not('published_at', 'is', null);

  if (queryFilters?.name?.$containsi) {
    query = query.ilike('name', `%${queryFilters.name.$containsi}%`);
  }

  if (queryFilters?.slug?.$eq) {
    query = query.eq('slug', queryFilters.slug.$eq);
  }

  if (queryFilters?.type?.$eq) {
    query = query.eq('type', queryFilters.type.$eq);
  }

  if (typeof queryFilters?.sellingPrice?.$gte === 'number') {
    query = query.gte('selling_price', queryFilters.sellingPrice.$gte);
  }

  if (typeof queryFilters?.sellingPrice?.$lte === 'number') {
    query = query.lte('selling_price', queryFilters.sellingPrice.$lte);
  }

  if (
    typeof queryFilters?.averageRating?.$gte === 'number' &&
    queryFilters.averageRating.$gte > 0
  ) {
    query = query.gte('average_rating', queryFilters.averageRating.$gte);
  }

  if (categorySlug) {
    query = query.eq('product_categories.categories.slug', categorySlug);
  }

  const sortKey = filters?.sort?.updatedAt?.toLowerCase();
  if (sortKey === 'popular') {
    query = query.order('total_selling', { ascending: false });
  } else if (sortKey === 'price_asc') {
    query = query.order('selling_price', { ascending: true });
  } else if (sortKey === 'price_desc') {
    query = query.order('selling_price', { ascending: false });
  } else if (sortKey === 'asc') {
    query = query.order('updated_at', { ascending: true });
  } else {
    query = query.order('updated_at', { ascending: false });
  }

  const page = filters?.pagination?.page || 1;
  const pageSize = filters?.pagination?.pageSize || 12;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await query.range(from, to);

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as unknown as RawProductRow[];
  const total = count ?? rows.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return {
    data: rows.map(mapProductRowToDto),
    meta: {
      pagination: {
        page,
        pageSize,
        pageCount,
        total,
      },
    },
  };
};

export const getProductDetail = async (
  slug: string
): Promise<getProductDetailResponse> => {
  const supabase = createSupabasePublicClient();

  const { data, error } = await supabase
    .from('products')
    .select(`${PRODUCT_BASE_FIELDS}, ${PRODUCT_RELATIONS}`)
    .eq('slug', slug)
    .not('published_at', 'is', null);

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as unknown as RawProductRow[];
  return {
    data: rows.map(mapProductRowToDto),
  };
};

export const getSearchProducts = async (
  payload: string
): Promise<getProductsResponse> => {
  const supabase = createSupabasePublicClient();

  const { data, error, count } = await supabase
    .from('products')
    .select(`${PRODUCT_BASE_FIELDS}, ${PRODUCT_LIST_RELATIONS}`, {
      count: 'exact',
    })
    .ilike('name', `%${payload}%`)
    .not('published_at', 'is', null)
    .order('name', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as unknown as RawProductRow[];
  const total = count ?? rows.length;

  return {
    data: rows.map(mapProductRowToDto),
    meta: {
      pagination: {
        page: 1,
        pageSize: Math.max(total, 1),
        pageCount: 1,
        total,
      },
    },
  };
};

export const getRelatedProducts = async (
  category: string
): Promise<getProductsResponse> => {
  const supabase = createSupabasePublicClient();

  const { data, error, count } = await supabase
    .from('products')
    .select(
      `${PRODUCT_BASE_FIELDS}, ${PRODUCT_LIST_INNER_CATEGORY_RELATIONS}`,
      {
        count: 'exact',
      }
    )
    .eq('product_categories.categories.slug', category)
    .not('published_at', 'is', null)
    .range(0, 4);

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as unknown as RawProductRow[];
  const total = count ?? rows.length;

  return {
    data: rows.map(mapProductRowToDto),
    meta: {
      pagination: {
        page: 1,
        pageSize: 5,
        pageCount: 1,
        total,
      },
    },
  };
};

export const getHotDealsProducts = async (): Promise<Product[]> => {
  const supabase = createSupabasePublicClient();

  const { data, error } = await supabase
    .from('products')
    .select(`${PRODUCT_BASE_FIELDS}, ${PRODUCT_LIST_RELATIONS}`)
    .gt('selling_price', 0)
    .not('published_at', 'is', null)
    .order('selling_price', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as unknown as RawProductRow[];
  const mapped = rows.map(mapProductRowToDto);

  return mapped
    .filter((item) => {
      if (!item.attributes.mrp) return false;
      const discountPct =
        ((item.attributes.mrp - item.attributes.sellingPrice) /
          item.attributes.mrp) *
        100;
      return discountPct >= 25;
    })
    .sort((low, high) => high.attributes.mrp - low.attributes.mrp)
    .slice(0, 3);
};

export const getBestRatingProducts = async (): Promise<Product[]> => {
  const supabase = createSupabasePublicClient();

  const { data, error } = await supabase
    .from('products')
    .select(`${PRODUCT_BASE_FIELDS}, ${PRODUCT_LIST_RELATIONS}`)
    .gt('average_rating', 3)
    .not('published_at', 'is', null)
    .order('average_rating', { ascending: false })
    .range(0, 3);

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as unknown as RawProductRow[];
  return rows.map(mapProductRowToDto);
};

export const getBestSellerProducts = async (): Promise<Product[]> => {
  const supabase = createSupabasePublicClient();

  const { data, error } = await supabase
    .from('products')
    .select(`${PRODUCT_BASE_FIELDS}, ${PRODUCT_LIST_RELATIONS}`)
    .not('published_at', 'is', null)
    .order('total_selling', { ascending: false })
    .range(0, 3);

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as unknown as RawProductRow[];
  return rows.map(mapProductRowToDto);
};
