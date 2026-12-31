import type { Metadata } from 'next';
import Form from 'next/form';
import { ApiError } from '@/api/client';
import { getApi } from '@/api/server';
import { DayChart } from '@/features/admin/day-chart';
import { DownloadReport } from '@/features/admin/download-button';
import { MoneyTable } from '@/features/admin/money-table';
import { ShareBars } from '@/features/admin/share-bars';
import { BRAND } from '@/lib/brand';
import { formatPlainDay, plainDay } from '@/lib/dates';
import { CATEGORY_NAMES } from '@/lib/labels';
import { formatMoney } from '@/lib/money';
import { dayParam, type RawParams } from '@/lib/params';
import { Button } from '@/ui/button';
import { Field } from '@/ui/field';
import { FilterLinks } from '@/ui/filter-links';
import { Notice } from '@/ui/notice';

export const metadata: Metadata = { title: 'Revenue' };

const PERIODS = [7, 30, 90];
const USUAL_DAYS = 30;

export default async function ReportPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const now = new Date();
  const to = dayParam(params.to) ?? plainDay(now);
  const from = dayParam(params.from) ?? plainDay(now, 1 - USUAL_DAYS);
  const hrefFor = (days: number) => `/admin/revenue?from=${plainDay(now, 1 - days)}&to=${plainDay(now)}`;
  const answer = await (await getApi()).salesReport({ from, to }).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 400) return error.message;
    throw error;
  });

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title">Revenue</h1>
        {typeof answer !== 'string' && <DownloadReport report={answer} name={`revenue-${from}-to-${to}`} />}
      </div>
      <div className="mb-8 flex flex-wrap items-end gap-x-8 gap-y-4">
        <FilterLinks
          label="Period"
          entries={PERIODS.map((days) => ({
            label: `${days} days`,
            href: hrefFor(days),
            isActive: from === plainDay(now, 1 - days) && to === plainDay(now),
          }))}
        />
        <Form action="/admin/revenue" className="flex flex-wrap items-end gap-3">
          <Field name="from" label="From" type="date" defaultValue={from} key={`from-${from}`} />
          <Field name="to" label="To" type="date" defaultValue={to} key={`to-${to}`} />
          <Button type="submit" look="line">
            Show
          </Button>
        </Form>
      </div>
      {typeof answer === 'string' ? (
        <Notice>{answer}</Notice>
      ) : (
        <>
          <p className="max-w-3xl text-lg">
            From {formatPlainDay(from)} to {formatPlainDay(to)} customers bought food for{' '}
            <strong className="whitespace-nowrap">{formatMoney(answer.goodsCents)}</strong> in {answer.orders}{' '}
            orders. The farms got {formatMoney(answer.farmersCents)} of it. {BRAND} earned{' '}
            <strong className="font-head text-title whitespace-nowrap">
              {formatMoney(answer.revenueCents)}
            </strong>
            .
          </p>
          <div className="mt-9 grid items-start gap-x-16 gap-y-10 xl:grid-cols-[1.6fr_1fr]">
            <section aria-labelledby="days">
              <h2 id="days" className="text-heading">
                Revenue per day
              </h2>
              <DayChart days={answer.byDay} />
            </section>
            <MoneyTable report={answer} />
          </div>
          <div className="mt-12 grid items-start gap-x-16 gap-y-10 lg:grid-cols-2">
            <ShareBars
              caption="Food sold per category"
              heading="Category"
              rows={answer.byCategory.map((row) => ({
                name: CATEGORY_NAMES[row.category],
                cents: row.goodsCents,
              }))}
            />
            <ShareBars
              caption="Best products"
              heading="Product"
              rows={answer.topProducts.map((row) => ({
                name: row.name,
                cents: row.goodsCents,
                note: `${row.quantity} sold`,
              }))}
            />
            <ShareBars
              caption="Best farms"
              heading="Farm"
              rows={answer.topFarms.map((row) => ({ name: row.name, cents: row.goodsCents }))}
            />
            <ShareBars
              caption="Food sold per warehouse"
              heading="Warehouse"
              rows={answer.byWarehouse.map((row) => ({
                name: row.name,
                cents: row.goodsCents,
                note: `${row.orders} orders`,
              }))}
            />
            <ShareBars
              caption="Who bought"
              heading="Buyer"
              rows={[
                { name: 'Homes', cents: answer.byBuyer.homesCents },
                { name: 'Restaurants', cents: answer.byBuyer.restaurantsCents },
              ]}
            />
          </div>
        </>
      )}
    </>
  );
}
