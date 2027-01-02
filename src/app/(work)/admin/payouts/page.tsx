import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import { PAYEES } from '@/api/schemas';
import { getApi } from '@/api/server';
import { RecordPayout } from '@/features/admin/record-payout';
import { PAYEE_NAMES } from '@/lib/labels';
import { formatMoney } from '@/lib/money';
import { oneOf, type RawParams } from '@/lib/params';
import { Empty } from '@/ui/empty';
import { Figures } from '@/ui/figures';
import { ListFilters, PageHead } from '@/ui/page-head';
import { Tabs } from '@/ui/tabs';

export const metadata: Metadata = { title: 'Payouts' };

const PATH = '/admin/payouts';
const sumOf = (rows: { payCents: number }[]) => rows.reduce((sum, { payCents }) => sum + payCents, 0);
const people = (count: number) => (count === 0 ? 'Nobody waits' : `${count} to pay`);

export default async function PayoutsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const kind = oneOf(PAYEES, (await searchParams).kind);
  const api = await getApi();
  const [all, { bonus }] = await Promise.all([api.openPayouts(), api.terms()]);
  const groups = PAYEES.map((name) => ({ name, rows: all.filter(({ payee }) => payee.kind === name) }));
  const shown = kind ? all.filter(({ payee }) => payee.kind === kind) : all;
  return (
    <>
      <PageHead title="Payouts" />
      <Figures
        figures={[
          { key: 'all', name: 'All together', cents: sumOf(all), note: people(all.length) },
          ...groups.map(({ name, rows }) => ({
            key: name,
            name: PAYEE_NAMES[name].many,
            cents: sumOf(rows),
            note: people(rows.length),
          })),
        ]}
      />
      <p className="my-5 max-w-prose text-ink-soft">
        Send the money with your bank first, then write it down here. A farm with more than{' '}
        {formatMoney(bonus.aboveCents)} gets a bonus of {bonus.percent}% on what is above it.
      </p>
      <ListFilters>
        <Tabs
          testId="payout-tabs"
          label="Who"
          entries={[
            { key: 'all', label: 'Everybody', href: PATH, isActive: !kind },
            ...groups.map(({ name, rows }) => ({
              key: name,
              label: PAYEE_NAMES[name].many,
              count: rows.length,
              href: PATH + toQuery({ kind: name }),
              isActive: kind === name,
            })),
          ]}
        />
      </ListFilters>
      {shown.length === 0 ? (
        <Empty icon="coins" title="Everybody is paid">
          The next amounts come with the next delivered orders.
        </Empty>
      ) : (
        <table id="payout-table" data-testid="payout-table" className="stack-table [--facts:3]">
          <caption className="sr-only">Who waits for money, the largest amount first</caption>
          <thead>
            <tr>
              <th scope="col">Who</th>
              <th scope="col" className="num">
                Orders
              </th>
              <th scope="col" className="num">
                Earned
              </th>
              <th scope="col" className="num">
                Bonus
              </th>
              <th scope="col" className="num at-end">
                To pay
              </th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((payout) => (
              <tr
                data-testid="payout-row"
                data-id={payout.payee.id}
                className="payout-row"
                key={`${payout.payee.kind} ${payout.payee.id}`}
              >
                <th scope="row">
                  {payout.payee.name}
                  <span className="under">{PAYEE_NAMES[payout.payee.kind].one}</span>
                </th>
                <td data-label="Orders" className="num">
                  {payout.orders}
                </td>
                <td data-label="Earned" className="num">
                  {formatMoney(payout.unpaidCents)}
                </td>
                <td data-label="Bonus" className={payout.bonusCents === 0 ? 'num text-ink-soft' : 'num'}>
                  {payout.bonusCents === 0 ? 'None' : formatMoney(payout.bonusCents)}
                </td>
                <td data-testid="payout-sum" className="num at-end font-bold">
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
