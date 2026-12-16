import Home from '@/components/pages/Home';
import generateMetadata from '@/lib/metadata';

export const revalidate = 300;

export const metadata = generateMetadata(
  { title: 'Best place for every oganic food' },
  { withSuffix: true }
);

const HomePage = () => {
  return <Home />;
};

export default HomePage;
