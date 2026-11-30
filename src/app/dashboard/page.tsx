import ECommerce from 'components/Dashboard/E-commerce';
import DefaultLayout from 'components/Dashboard/DefaultLayout';
import { fetchAppointments, fetchOrders, get_all_records } from 'config/fetch';
import { cookies } from 'next/headers';
import { toDashboardOrders } from 'utils/dashboard-analytics';
import { toLeadSourceCounts } from 'utils/lead-sources';

async function DashboardMain() {
  const cookie = await cookies();
  const token = cookie.get('admin_access_token')?.value;
  const superAdmin = cookie.get('super_admin_access_token')?.value;
  const finaltoken = token || superAdmin || '';
  const [records, orders, appointments] = await Promise.all([
    get_all_records(finaltoken),
    fetchOrders(finaltoken),
    fetchAppointments(finaltoken)
  ]);

  return (
    <DefaultLayout>
      {/* Orders are trimmed on the server: no addresses, emails or phones
          reach the browser, only what the charts and lists show. Appointment
          requests arrive as counts only. */}
      <ECommerce
        records={records}
        orders={toDashboardOrders(orders ?? [])}
        leadSources={toLeadSourceCounts(appointments ?? [])}
      />
    </DefaultLayout>
  );
}

export default DashboardMain;
