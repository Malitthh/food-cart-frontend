import type { Earnings } from '@/api/schemas';
import { formatDay } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import { Empty } from '@/ui/empty';
import { Figures } from '@/ui/figures';
import { PageHead } from '@/ui/page-head';
import { Tag } from '@/ui/tag';

type Sums = Pick<Earnings, 'comingCents' | 'unpaidCents' | 'paidCents'>;

/** The three sums that matter to somebody who earns here. */
export function EarnedFigures({ money }: { money: Sums }) {
  return (
    <Figures
      figures={[
        {
          key: 'unpaid',
          name: 'Waits for you',
          cents: money.unpaidCents,
          note: 'We pay it with the next payout',
        },
        {
          key: 'coming',
          name: 'On its way',
          cents: money.comingCents,
          note: 'In orders that are not delivered yet',
        },
        { key: 'paid', name: 'Paid so far', cents: money.paidCents },
      ]}
    />
  );
}

type Props = {
  earnings: Earnings;
  /** How the money is worked out, in the words of this role. */
  rule: string;
  /** Only farms get a bonus. */
  withBonus?: boolean;
};

/** The money of a farm, a store or a driver: what comes, what waits and what was paid. */
export function OwnEarnings({ earnings, rule, withBonus = false }: Props) {
  const { sales, payouts } = earnings;
  return (
    <>
      <PageHead title="Earnings" />
      <EarnedFigures money={earnings} />
      <p className="mt-6 max-w-prose text-ink-soft">{rule}</p>
      <div className="mt-9 earning-lists">
        <section data-testid="sales-section" aria-labelledby="sales">
          <h2 id="sales" className="mb-3 text-heading">
            Delivered orders
          </h2>
          {sales.length === 0 ? (
            <Empty icon="receipt" title="No order is delivered yet" />
          ) : (
            <table id="sale-table" data-testid="sale-table" className="stack-table">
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
                  <tr
                    data-testid="sale-row"
                    data-id={sale.orderNumber}
                    className="sale-row"
                    key={sale.orderNumber}
                  >
                    <th scope="row" className="whitespace-nowrap tabular-nums">
                      {sale.orderNumber}
                      <span className="under">{formatDay(sale.at)}</span>
                    </th>
                    <td className="whole-line">
                      <Tag tone={sale.paid ? 'good' : 'waiting'} status={sale.paid ? 'paid' : 'not-paid'}>
                        {sale.paid ? 'Paid' : 'Not paid yet'}
                      </Tag>
                    </td>
                    <td className="num at-end">{formatMoney(sale.cents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <section data-testid="payouts-section" aria-labelledby="payouts">
          <h2 id="payouts" className="mb-3 text-heading">
            Payouts
          </h2>
          {payouts.length === 0 ? (
            <p className="text-ink-soft">There was no payout yet.</p>
          ) : (
            <table id="payout-table" data-testid="payout-table" className="stack-table">
              <caption className="sr-only">Payouts, the newest first</caption>
              <thead>
                <tr>
                  <th scope="col">Day</th>
                  <th scope="col" className="num">
                    Orders
                  </th>
                  {withBonus && (
                    <th scope="col" className="num">
                      Bonus
                    </th>
                  )}
                  <th scope="col" className="num at-end">
                    Paid
                  </th>
                </tr>
              </thead>
              <tbody>
                {payouts.map((payout) => (
                  <tr data-testid="payout-row" data-id={payout.id} className="payout-row" key={payout.id}>
                    <th scope="row">{formatDay(payout.at)}</th>
                    <td data-label="Orders" className="num">
                      {payout.orders}
                    </td>
                    {withBonus && (
                      <td data-label="Bonus" className="num">
                        {formatMoney(payout.bonusCents)}
                      </td>
                    )}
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
