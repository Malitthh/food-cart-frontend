import type { Metadata } from 'next';
import Form from 'next/form';
import { ApiError } from '@/api/client';
import { getApi } from '@/api/server';
import { DayChart } from '@/features/admin/day-chart';
import { DownloadReport } from '@/features/admin/download-button';
import { Kept } from '@/features/admin/kept';
import { ReportRings } from '@/features/admin/report-rings';
import { ShareBars } from '@/features/admin/share-bars';
import { BRAND } from '@/lib/brand';
import { formatPlainDay, plainDay } from '@/lib/dates';
import { dayParam, type RawParams } from '@/lib/params';
import { Button } from '@/ui/button';
import { DateBox } from '@/ui/date-box';
import { Figures } from '@/ui/figures';
import { FilterLinks } from '@/ui/filter-links';
import { Notice } from '@/ui/notice';
import { PageHead } from '@/ui/page-head';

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
      <PageHead title="Revenue">
        {typeof answer !== 'string' && <DownloadReport report={answer} name={`revenue-${from}-to-${to}`} />}
      </PageHead>
      <div className="control-row mb-8">
        <FilterLinks
          label="Period"
          entries={PERIODS.map((days) => ({
            label: `${days} days`,
            href: hrefFor(days),
            isActive: from === plainDay(now, 1 - days) && to === plainDay(now),
          }))}
        />
        <Form action="/admin/revenue" className="control-group">
          <DateBox name="from" label="From" value={from} key={`from-${from}`} />
          <DateBox name="to" label="To" value={to} key={`to-${to}`} />
          <Button type="submit" look="line">
            Show
          </Button>
        </Form>
      </div>
      {typeof answer === 'string' ? (
        <Notice>{answer}</Notice>
      ) : (
        <>
          <Figures
            figures={[
              { name: `${BRAND} earned`, cents: answer.revenueCents, note: `from ${answer.orders} orders` },
              {
                name: 'Food sold',
                cents: answer.goodsCents,
                note: `${formatPlainDay(from)} to ${formatPlainDay(to)}`,
              },
              { name: 'Farms got', cents: answer.farmersCents, note: 'for their food' },
            ]}
          />
          <div className="mt-9">
            <ReportRings report={answer} />
          </div>
          <Kept report={answer} />
          <section aria-labelledby="days" className="mt-10">
            <h2 id="days" className="text-heading">
              Revenue per day
            </h2>
            <DayChart days={answer.byDay} />
          </section>
          <div className="mt-12 grid items-start gap-x-16 gap-y-10 lg:grid-cols-2">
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
