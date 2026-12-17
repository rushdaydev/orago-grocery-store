import OrderHistoryTable from '@/components/parts/Account/OrderHistory/OrderHistoryTable';
import ShippingAddress from '@/components/parts/Account/ShippingAddress/ShippingAddress';
import UserProfile from '@/components/parts/Account/UserProfile/UserProfile';
import { Link } from '@/components/parts/Link';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

const DashboardComponent = () => {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <UserProfile />
      <ShippingAddress />
      <div className="col-span-1 md:col-span-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-foreground">
                Recent Order History
              </h2>
              <Link
                href="/account/orders-history"
                className="text-sm font-semibold text-primary hover:underline"
              >
                View All
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <OrderHistoryTable pageSize={6} pagination={false} />
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default DashboardComponent;
