import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { formatDay } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import { Empty } from '@/ui/empty';
import { Figures } from '@/ui/figures';
import { PageHead } from '@/ui/page-head';
import { Tag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Earnings' };

export default async function EarningsPage() {
  const api = await getApi();
  const [{ comingCents, unpaidCents, paidCents, sales, payouts }, { bonus, sharePercent }] =
    await Promise.all([api.earnings(), api.prices()]);
  return (
    <>
      <PageHead title="Earnings" />
      <Figures
        figures={[
          { name: 'Waits for you', value: formatMoney(unpaidCents), note: 'We pay it with the next payout' },
          {
            name: 'On its way',
            value: formatMoney(comingCents),
            note: 'In orders that are not delivered yet',
          },
          { name: 'Paid so far', value: formatMoney(paidCents) },
        ]}
      />
      <p className="mt-6 max-w-prose text-ink-soft">
        You always get the price you named. Customers pay {sharePercent}% on top, and that is our share. When
        a payout is over {formatMoney(bonus.aboveCents)}, you get {bonus.percent}% more on what is above it.
      </p>
      <div className="mt-9 grid items-start gap-x-16 gap-y-10 lg:grid-cols-2">
        <section aria-labelledby="sales">
          <h2 id="sales" className="mb-3 text-heading">
            Delivered orders
          </h2>
          {sales.length === 0 ? (
            <Empty icon="receipt" title="No order is delivered yet" />
          ) : (
            <table className="stack-table">
              <caption className="sr-only">Delivered orders, the newest first</caption>
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">Delivered</th>
                  <th scope="col">State</th>
                  <th scope="col" className="num">
                    You get
                  </th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => (
                  <tr key={sale.orderNumber}>
                    <th scope="row" className="tabular-nums">
                      {sale.orderNumber}
                    </th>
                    <td data-label="Delivered">{formatDay(sale.at)}</td>
                    <td data-label="State">
                      <Tag tone={sale.paid ? 'good' : 'waiting'}>{sale.paid ? 'Paid' : 'Not paid yet'}</Tag>
                    </td>
                    <td data-label="You get" className="num">
                      {formatMoney(sale.cents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <section aria-labelledby="payouts">
          <h2 id="payouts" className="mb-3 text-heading">
            Payouts
          </h2>
          {payouts.length === 0 ? (
            <p className="text-ink-soft">There was no payout yet.</p>
          ) : (
            <table className="stack-table">
              <caption className="sr-only">Payouts, the newest first</caption>
              <thead>
                <tr>
                  <th scope="col">Day</th>
                  <th scope="col" className="num">
                    Orders
                  </th>
                  <th scope="col" className="num">
                    Bonus
                  </th>
                  <th scope="col" className="num">
                    Paid
                  </th>
                </tr>
              </thead>
              <tbody>
                {payouts.map((payout) => (
                  <tr key={payout.id}>
                    <th scope="row">{formatDay(payout.at)}</th>
                    <td data-label="Orders" className="num">
                      {payout.orders}
                    </td>
                    <td data-label="Bonus" className="num">
                      {formatMoney(payout.bonusCents)}
                    </td>
                    <td data-label="Paid" className="num">
                      {formatMoney(payout.cents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </>
  );
}
