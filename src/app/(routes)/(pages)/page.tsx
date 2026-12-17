import Home from '@/components/pages/Home';
import generateMetadata from '@/lib/metadata';

export const dynamic = 'force-dynamic';

export const metadata = generateMetadata(
  { title: 'Best place for every organic food' },
  { withSuffix: true }
);

const HomePage = () => {
  return <Home />;
};

export default HomePage;
