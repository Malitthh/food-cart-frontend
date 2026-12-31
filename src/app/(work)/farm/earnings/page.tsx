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
    await Promise.all([api.earnings(), api.terms()]);
  return (
    <>
      <PageHead title="Earnings" />
      <Figures
        figures={[
          { name: 'Waits for you', cents: unpaidCents, note: 'We pay it with the next payout' },
          {
            name: 'On its way',
            cents: comingCents,
            note: 'In orders that are not delivered yet',
          },
          { name: 'Paid so far', cents: paidCents },
        ]}
      />
      <p className="mt-6 max-w-prose text-ink-soft">
        You always get the price you named. Customers pay {sharePercent}% on top, and that is our share. When
        a payout is over {formatMoney(bonus.aboveCents)}, you get {bonus.percent}% more on what is above it.
      </p>
      <div className="mt-9 earning-lists">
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
                  <th scope="col">State</th>
                  <th scope="col" className="num at-end">
                    You get
                  </th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => (
                  <tr key={sale.orderNumber}>
                    <th scope="row" className="whitespace-nowrap tabular-nums">
                      {sale.orderNumber}
                      <span className="under">{formatDay(sale.at)}</span>
                    </th>
                    <td className="whole-line">
                      <Tag tone={sale.paid ? 'good' : 'waiting'}>{sale.paid ? 'Paid' : 'Not paid yet'}</Tag>
                    </td>
                    <td className="num at-end">{formatMoney(sale.cents)}</td>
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
                  <th scope="col" className="num at-end">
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
                    <td className="num at-end">{formatMoney(payout.cents)}</td>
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
