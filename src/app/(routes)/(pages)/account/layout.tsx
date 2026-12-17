import AccountSidebar from '@/components/parts/Navbar/AccountSidebar/AccountSidebar';

const AccoutLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <main className="container flex flex-col gap-6 py-8 lg:flex-row">
      <AccountSidebar />
      <section className="w-full min-w-0">{children}</section>
    </main>
  );
};

export default AccoutLayout;
