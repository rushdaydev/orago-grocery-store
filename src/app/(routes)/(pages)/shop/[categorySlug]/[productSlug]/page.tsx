import ProductDetails from '@/components/pages/ProductDetails';

type Params = {
  params: {
    productSlug: string;
  };
};

const ProductDetailsPage = ({ params }: Params) => {
  const { productSlug } = params;

  return <ProductDetails productSlug={productSlug} />;
};

export default ProductDetailsPage;
