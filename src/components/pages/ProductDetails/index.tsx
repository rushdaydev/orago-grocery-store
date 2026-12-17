import { notFound } from 'next/navigation';

import AdditionalProductDetail from '@/components/parts/Product/AdditionalProductDetail/AdditionalProductDetail';
import CarouselProduct from '@/components/parts/Product/CarouselProduct';
import ProductDetail from '@/components/parts/Product/ProductDetail';
import { getProductDetail, getRelatedProducts } from '@/repositories/products';

type ProductDetailProps = {
  productSlug: string;
};

const ProductDetails = async ({ productSlug }: ProductDetailProps) => {
  const { data: product } = await getProductDetail(productSlug);

  if (!product || product.length === 0) {
    notFound();
  }

  const categorySlug =
    product[0].attributes.categories.data[0]?.attributes.slug;

  const relatedProductsResponse = categorySlug
    ? (await getRelatedProducts(categorySlug)).data
    : [];

  const relatedProducts = relatedProductsResponse.filter(
    (item) => item.id !== product[0].id
  );

  return (
    <div className="container">
      <ProductDetail product={product[0]} />
      <AdditionalProductDetail product={product[0]} />
      <CarouselProduct
        productList={relatedProducts}
        title="Goes Well With"
        type="ProductPage"
      />
    </div>
  );
};

export default ProductDetails;
