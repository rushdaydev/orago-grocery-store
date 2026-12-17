import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Product } from '@/repositories/products/types';

import AdditionalDescription from './AdditionalDescription';
import AdditionalInformation from './AdditionalInformation';
import CustomerFeedback from './CustomerFeedback';

type AdditionalProductDetailProps = {
  product: Product;
};

const AdditionalProductDetail = ({ product }: AdditionalProductDetailProps) => {
  const categorySlug =
    product.attributes.categories.data[0]?.attributes.slug ?? '';

  return (
    <section
      id="product-tabs"
      className="my-10 rounded-xl border border-border bg-card p-6 lg:p-8"
    >
      <Tabs defaultValue="descriptions">
        <TabsList className="h-auto w-full justify-start gap-6 rounded-none border-b border-border bg-transparent p-0 flex-wrap">
          <TabsTrigger value="descriptions" className="px-1 pb-3">
            Description
          </TabsTrigger>
          <TabsTrigger value="additionalInformation" className="px-1 pb-3">
            Nutrition &amp; Origin
          </TabsTrigger>
          <TabsTrigger value="customerFeedback" className="px-1 pb-3">
            Customer Reviews ({product.attributes.ratings.data.length})
          </TabsTrigger>
        </TabsList>

        <div className="pt-6">
          <TabsContent value="descriptions">
            <AdditionalDescription
              description={product.attributes.additionalDescription}
              categorySlug={categorySlug}
              productName={product.attributes.name}
              mrpPrice={product.attributes.mrp}
              sellingPrice={product.attributes.sellingPrice}
              type={product.attributes.type}
            />
          </TabsContent>
          <TabsContent value="additionalInformation">
            <AdditionalInformation
              weight={product.attributes.itemQuantityType}
              color={product.attributes.color}
              type={product.attributes.type}
              category={product.attributes.categories.data[0].attributes.name}
            />
          </TabsContent>
          <TabsContent value="customerFeedback">
            <CustomerFeedback productId={product.id} />
          </TabsContent>
        </div>
      </Tabs>
    </section>
  );
};

export default AdditionalProductDetail;
