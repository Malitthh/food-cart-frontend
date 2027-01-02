import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { DayChart } from '@/features/admin/day-chart';
import { People } from '@/features/admin/people';
import { ReportRings } from '@/features/admin/report-rings';
import { Tasks } from '@/features/admin/tasks';
import { Troubles } from '@/features/admin/troubles';
import { WarehouseTable } from '@/features/admin/warehouse-table';
import { Summary } from '@/features/ratings/summary';
import { BRAND } from '@/lib/brand';
import { plainDay } from '@/lib/dates';
import { shareText } from '@/lib/shares';
import { ButtonLink } from '@/ui/button';
import { Figures } from '@/ui/figures';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Overview' };

const DAYS = 30;
const runs = (count: number) => `${count} ${count === 1 ? 'driver is' : 'drivers are'} on the road`;

/** First what waits for an admin, then who is with us, then the money. */
export default async function AdminOverviewPage() {
  const now = new Date();
  const api = await getApi();
  const [overview, report, warehouses] = await Promise.all([
    api.overview(),
    api.salesReport({ from: plainDay(now, 1 - DAYS), to: plainDay(now) }),
    api.staffWarehouses(),
  ]);
  const { tasks, today } = overview;
  return (
    <>
      <PageHead title="Overview">
        <ButtonLink data-testid="to-revenue" href="/admin/revenue" look="line" icon="chart">
          Revenue report
        </ButtonLink>
      </PageHead>
      <p className="mb-5 text-ink-soft">
        Today: {today.orders} {today.orders === 1 ? 'order' : 'orders'}, and {runs(today.onTheRoad)}.
      </p>
      <section data-testid="tasks-section" aria-labelledby="tasks">
        <h2 id="tasks" className="mb-3 text-heading">
          Waiting for you
        </h2>
        <Tasks tasks={tasks} ratings={overview.ratings} />
      </section>
      <section data-testid="troubles-section" aria-labelledby="troubles" className="mt-10 scroll-mt-20">
        <h2 id="troubles" className="mb-3 text-heading">
          Orders that stand still
        </h2>
        <Troubles troubles={overview.troubles} now={now} />
      </section>
      <section data-testid="people-section" aria-labelledby="people" className="mt-10">
        <h2 id="people" className="mb-3 text-heading">
          Who is with us
        </h2>
        <People people={overview.people} />
      </section>
      <section data-testid="money-section" aria-labelledby="money" className="mt-10">
        <h2 id="money" className="mb-3 text-heading">
          Money, the last {DAYS} days
        </h2>
        <Figures
          figures={[
            { key: 'paid', name: 'Buyers paid', cents: report.paidCents, note: `${report.orders} orders` },
            {
              key: 'partners',
              name: 'For our partners',
              cents: report.farmersCents + report.storesCents + report.driversCents + report.bonusCents,
              note: 'Farms, stores and drivers',
            },
            {
              key: 'left',
              name: `${BRAND} keeps`,
              cents: report.keptCents,
              note: shareText(report.keptCents, report.paidCents),
            },
            {
              key: 'to-pay',
              name: 'Still to pay',
              cents: tasks.payoutCents,
              note: `${tasks.payouts} payouts to make`,
            },
          ]}
        />
        <div className="mt-10">
          <ReportRings report={report} />
        </div>
      </section>
      <section data-testid="days-section" aria-labelledby="days" className="mt-10">
        <h2 id="days" className="text-heading">
          Left for {BRAND} per day
        </h2>
        <DayChart days={report.byDay} />
      </section>
      <section data-testid="quality-section" aria-labelledby="quality" className="mt-10">
        <h2 id="quality" className="mb-3 text-heading">
          What customers say
        </h2>
        <div className="grid gap-5 xl:grid-cols-2">
          <Summary title="All stores" summary={overview.ratings.stores} />
          <Summary title="All drivers" summary={overview.ratings.drivers} />
        </div>
      </section>
      <section data-testid="warehouses-section" aria-labelledby="warehouses" className="mt-10">
        <h2 id="warehouses" className="mb-3 text-heading">
          Stores
        </h2>
        <WarehouseTable warehouses={warehouses} />
      </section>
    </>
  );
}
