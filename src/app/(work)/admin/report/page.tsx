import type { Metadata } from 'next';
import Form from 'next/form';
import { ApiError } from '@/api/client';
import { getApi, requireRole } from '@/api/server';
import { DayChart } from '@/features/admin/day-chart';
import { DownloadReport } from '@/features/admin/download-button';
import { ShareBars } from '@/features/admin/share-bars';
import { formatPlainDay, plainDay } from '@/lib/dates';
import { CATEGORY_NAMES } from '@/lib/labels';
import { formatMoney } from '@/lib/money';
import { dayParam, type RawParams } from '@/lib/params';
import { Button } from '@/ui/button';
import { Field } from '@/ui/field';
import { FilterLinks } from '@/ui/filter-links';
import { Notice } from '@/ui/notice';

export const metadata: Metadata = { title: 'Sales' };

const PERIODS = [7, 30, 90];
const USUAL_DAYS = 30;

export default async function ReportPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireRole(['admin'], '/admin/report');
  const params = await searchParams;
  const now = new Date();
  const to = dayParam(params.to) ?? plainDay(now);
  const from = dayParam(params.from) ?? plainDay(now, 1 - USUAL_DAYS);
  const hrefFor = (days: number) => `/admin/report?from=${plainDay(now, 1 - days)}&to=${plainDay(now)}`;
  const answer = await (await getApi()).salesReport({ from, to }).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 400) return error.message;
    throw error;
  });

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title">Sales</h1>
        {typeof answer !== 'string' && <DownloadReport report={answer} name={`sales-${from}-to-${to}`} />}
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
        <Form action="/admin/report" className="flex flex-wrap items-end gap-3">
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
            From {formatPlainDay(from)} to {formatPlainDay(to)} the shop earned{' '}
            <strong className="font-head text-title whitespace-nowrap">
              {formatMoney(answer.profitCents)}
            </strong>{' '}
            on {formatMoney(answer.incomeCents)} of goods sold. The goods cost {formatMoney(answer.costCents)}
            .
          </p>
          <p className="mt-1 text-ink-soft">
            {answer.orders} orders, {formatMoney(answer.averageCents)} each on average. Delivery fees are not
            counted.
          </p>
          <section aria-labelledby="days" className="mt-9">
            <h2 id="days" className="text-heading">
              Income per day
            </h2>
            <DayChart days={answer.byDay} />
          </section>
          <div className="mt-12 grid items-start gap-x-16 gap-y-10 lg:grid-cols-2">
            <ShareBars
              caption="Income per category"
              heading="Category"
              rows={answer.byCategory.map((row) => ({
                name: CATEGORY_NAMES[row.category],
                cents: row.incomeCents,
              }))}
            />
            <ShareBars
              caption="Best products"
              heading="Product"
              rows={answer.topProducts.map((row) => ({
                name: row.name,
                cents: row.incomeCents,
                note: `${row.quantity} sold`,
              }))}
            />
          </div>
        </>
      )}
    </>
  );
}
