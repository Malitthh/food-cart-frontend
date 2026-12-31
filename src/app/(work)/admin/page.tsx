import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { DayChart } from '@/features/admin/day-chart';
import { ReportRings } from '@/features/admin/report-rings';
import { WarehouseTable } from '@/features/admin/warehouse-table';
import { Jobs } from '@/features/staff/jobs';
import { BRAND } from '@/lib/brand';
import { plainDay } from '@/lib/dates';
import { ButtonLink } from '@/ui/button';
import { Figures } from '@/ui/figures';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Overview' };

const DAYS = 30;

export default async function AdminOverviewPage() {
  const now = new Date();
  const api = await getApi();
  const [report, payouts, warehouses, summary] = await Promise.all([
    api.salesReport({ from: plainDay(now, 1 - DAYS), to: plainDay(now) }),
    api.openPayouts(),
    api.staffWarehouses(),
    api.summary(),
  ]);
  const owed = payouts.reduce((sum, { unpaidCents }) => sum + unpaidCents, 0);
  return (
    <>
      <PageHead title="Overview">
        <ButtonLink href="/admin/revenue" look="line" icon="chart">
          Revenue report
        </ButtonLink>
      </PageHead>
      <p className="mb-3 text-ink-soft">The last {DAYS} days</p>
      <Figures
        figures={[
          { name: 'Food sold', cents: report.goodsCents, note: `${report.orders} orders` },
          { name: 'Revenue', cents: report.revenueCents, note: 'Share, delivery and Plus' },
          { name: `${BRAND} keeps`, cents: report.keptCents, note: 'After the bonus for farms' },
          { name: 'Owed to farms', cents: owed, note: `${payouts.length} farms to pay` },
        ]}
      />
      <div className="mt-10">
        <ReportRings report={report} />
      </div>
      <section aria-labelledby="days" className="mt-10">
        <h2 id="days" className="text-heading">
          Revenue per day
        </h2>
        <DayChart days={report.byDay} />
      </section>
      <section aria-labelledby="warehouses" className="mt-10">
        <h2 id="warehouses" className="mb-3 text-heading">
          Warehouses
        </h2>
        <WarehouseTable warehouses={warehouses} />
      </section>
      <section aria-labelledby="jobs" className="mt-10">
        <h2 id="jobs" className="mb-3 text-heading">
          What waits in the office
        </h2>
        <Jobs summary={summary} />
      </section>
    </>
  );
}
