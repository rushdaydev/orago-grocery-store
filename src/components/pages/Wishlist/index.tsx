import WishlistTable from '@/components/parts/Wishlist/WishlistTable';

const Wishlist = () => {
  return (
    <section className="container py-8">
      <div className="mb-8 text-center">
        <h1 className="font-serif text-3xl font-bold text-foreground lg:text-4xl">
          My Wishlist
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Saved organic staples ready for your next basket.
        </p>
      </div>
      <WishlistTable />
    </section>
  );
};

export default Wishlist;
