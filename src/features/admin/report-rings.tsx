import type { SalesReport } from '@/api/schemas';
import { foodParts, splitParts } from '@/lib/shares';
import { RingChart } from './ring-chart';

/** The two questions of an owner: what do people buy, and who gets the money? */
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
        title="Who gets the money"
        heading="Who"
        parts={splitParts(report)}
        unit="paid by buyers"
        empty="Nobody paid anything in this time."
      />
    </div>
  );
}
