import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { RecordPayout } from '@/features/admin/record-payout';
import { formatMoney } from '@/lib/money';
import { Empty } from '@/ui/empty';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Payouts' };

export default async function PayoutsPage() {
  const api = await getApi();
  const [payouts, { bonus }] = await Promise.all([api.openPayouts(), api.prices()]);
  return (
    <>
      <PageHead title="Payouts" />
      <p className="mb-5 max-w-prose text-ink-soft">
        Send the money with your bank first, then write it down here. A payout over{' '}
        {formatMoney(bonus.aboveCents)} gets a bonus of {bonus.percent}% on what is above it.
      </p>
      {payouts.length === 0 ? (
        <Empty icon="coins" title="Every farm is paid">
          The next amounts come with the next delivered orders.
        </Empty>
      ) : (
        <table className="stack-table">
          <caption className="sr-only">Farms that wait for money</caption>
          <thead>
            <tr>
              <th scope="col">Farm</th>
              <th scope="col" className="num">
                Orders
              </th>
              <th scope="col" className="num">
                Earned
              </th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {payouts.map(({ farm, orders, unpaidCents }) => (
              <tr key={farm.id}>
                <th scope="row">{farm.name}</th>
                <td data-label="Orders" className="num">
                  {orders}
                </td>
                <td data-label="Earned" className="num">
                  {formatMoney(unpaidCents)}
                </td>
                <td>
                  <div className="row-actions">
                    <RecordPayout farm={farm} unpaidCents={unpaidCents} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
