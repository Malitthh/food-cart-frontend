import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { RecordPayout } from '@/features/admin/record-payout';
import { formatMoney } from '@/lib/money';
import { Empty } from '@/ui/empty';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Payouts' };

export default async function PayoutsPage() {
  const api = await getApi();
  const [payouts, { bonus }] = await Promise.all([api.openPayouts(), api.terms()]);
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
              <th scope="col" className="num">
                Bonus
              </th>
              <th scope="col" className="num">
                To pay
              </th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {payouts.map((payout) => (
              <tr key={payout.farm.id}>
                <th scope="row">{payout.farm.name}</th>
                <td data-label="Orders" className="num">
                  {payout.orders}
                </td>
                <td data-label="Earned" className="num">
                  {formatMoney(payout.unpaidCents)}
                </td>
                <td data-label="Bonus" className="num">
                  {formatMoney(payout.bonusCents)}
                </td>
                <td data-label="To pay" className="num font-bold">
                  {formatMoney(payout.payCents)}
                </td>
                <td>
                  <div className="row-actions">
                    <RecordPayout payout={payout} />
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
