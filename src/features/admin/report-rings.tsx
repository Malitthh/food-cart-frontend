import type { SalesReport } from '@/api/schemas';
import { foodParts, revenueParts } from '@/lib/shares';
import { RingChart } from './ring-chart';

/** The two questions of an owner: what do people buy, and what do we earn with it? */
export function ReportRings({ report }: { report: SalesReport }) {
  return (
    <div className="ring-pair">
      <RingChart
        title="What people bought"
        heading="Food"
        parts={foodParts(report)}
        unit="food sold"
        empty="Nothing was sold in this time."
      />
      <RingChart
        title="Where our money comes from"
        heading="Source"
        parts={revenueParts(report)}
        unit="revenue"
        empty="There was no revenue in this time."
      />
    </div>
  );
}
