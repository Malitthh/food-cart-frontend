import type { Metadata } from 'next';
import { ApiError, toQuery } from '@/api/client';
import { getApi } from '@/api/server';
import { DayChart } from '@/features/admin/day-chart';
import { DownloadReport } from '@/features/admin/download-button';
import { Kept } from '@/features/admin/kept';
import { usualRanges } from '@/features/admin/range';
import { RangeFilter } from '@/features/admin/range-filter';
import { ReportRings } from '@/features/admin/report-rings';
import { ShareBars } from '@/features/admin/share-bars';
import { BRAND } from '@/lib/brand';
import { formatPlainDay, plainDay } from '@/lib/dates';
import { dayParam, type RawParams } from '@/lib/params';
import { Figures } from '@/ui/figures';
import { FilterLinks } from '@/ui/filter-links';
import { Notice } from '@/ui/notice';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Revenue' };

const PATH = '/admin/revenue';
const USUAL_DAYS = 30;

export default async function ReportPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const now = new Date();
  const today = plainDay(now);
  const to = dayParam(params.to) ?? today;
  const from = dayParam(params.from) ?? plainDay(now, 1 - USUAL_DAYS);
  const answer = await (await getApi()).salesReport({ from, to }).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 400) return error.details.fields?.from ?? error.message;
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
          entries={usualRanges(today).map(({ label, ...range }) => ({
            label,
            href: PATH + toQuery(range),
            isActive: from === range.from && to === range.to,
          }))}
        />
        <RangeFilter key={`${from} ${to}`} path={PATH} from={from} to={to} today={today} />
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
