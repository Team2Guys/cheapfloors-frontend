import { cookies } from 'next/headers';
import { fetchOrderForInvoice } from 'config/fetch';
import InvoiceView from 'components/Dashboard/invoice/InvoiceView';

// The printable delivery invoice for one order, opened from the Orders and
// Free Sample Orders tables. The proxy keeps /dashboard behind the admin login.
const OrderInvoicePage = async ({
  params
}: {
  params: Promise<{ orderId: string }>;
}) => {
  const { orderId } = await params;
  const allCookies = await cookies();
  const token =
    allCookies.get('super_admin_access_token')?.value ||
    allCookies.get('admin_access_token')?.value;

  const order = await fetchOrderForInvoice(decodeURIComponent(orderId), token);
  const isFreeSample =
    order?.isfreesample === true || order?.isfreesample === 'true';

  return (
    <InvoiceView
      order={order}
      backHref={isFreeSample ? '/dashboard/free-sample' : '/dashboard/orders'}
    />
  );
};

export default OrderInvoicePage;
