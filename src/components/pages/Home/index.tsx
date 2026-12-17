import dynamic from 'next/dynamic';

const Banner = dynamic(() => import('@/components/parts/Banner'));
const TopCategoryList = dynamic(
  () => import('@/components/parts/Category/TopCategoryList')
);
const Feature = dynamic(() => import('@/components/parts/Feature/Feature'));
const HeroSlider = dynamic(() => import('@/components/parts/HeroSlider'));
const CarouselProduct = dynamic(
  () => import('@/components/parts/Product/CarouselProduct')
);
const Testimonial = dynamic(
  () => import('@/components/parts/Testimonial/Testimonial')
);
import { getCategories } from '@/repositories/categories';
import {
  getBestRatingProducts,
  getBestSellerProducts,
} from '@/repositories/products';
import { getSlider } from '@/repositories/slider';

const campaignData = [
  {
    title: 'WEEKLY CURATION',
    campaign: 'The Kemang Harvest Box',
    description:
      '12 seasonal highland greens, root crops, and culinary herbs delivered every Tuesday morning.',
    price: 185000,
    cta: '/shop/organic-vegetables',
    ctaLabel: 'Shop Harvest Box',
    imageUrl: 'bg-[url("/images/banner.webp")]',
  },
  {
    title: 'SMALL-BATCH PANTRY',
    campaign: 'Raw Honey & Cold-Pressed Oils',
    description:
      'Single-origin Kalimantan forest honey, stone-milled flours, and organic botanicals.',
    cta: '/shop',
    ctaLabel: 'Explore Pantry',
    imageUrl: 'bg-[url("/images/banner-2.webp")]',
  },
];

const Home = async () => {
  const [
    sliderList,
    categoryList,
    bestRatingProductList,
    bestSellerProductList,
  ] = await Promise.all([
    getSlider(),
    getCategories(),
    getBestRatingProducts(),
    getBestSellerProducts(),
  ]);

  return (
    <div className="space-y-16 pb-6 lg:space-y-24">
      <HeroSlider sliderList={sliderList.data} />

      <TopCategoryList categoryList={categoryList.data} />

      <CarouselProduct
        productList={bestRatingProductList}
        title="Popular This Week"
        subtitle="Morning arrivals from our partner highland growers."
      />

      <Feature />

      <section className="container grid grid-cols-1 gap-6 md:grid-cols-2">
        {campaignData.map((item) => (
          <Banner
            key={item.campaign}
            title={item.title}
            campaign={item.campaign}
            description={item.description}
            imageurl={item.imageUrl}
            price={item.price}
            cta={item.cta}
            ctaLabel={item.ctaLabel}
          />
        ))}
      </section>

      <CarouselProduct
        productList={bestSellerProductList}
        title="Best Selling Harvest"
        subtitle="Customer favorites restocked daily."
      />

      <Testimonial />
    </div>
  );
};

export default Home;
