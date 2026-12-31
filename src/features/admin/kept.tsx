import type { SalesReport } from '@/api/schemas';
import { BRAND } from '@/lib/brand';
import { formatMoney } from '@/lib/money';

/** From the revenue to what is left. Wages and petrol still go off that, and the shop does not know them. */
export function Kept({ report }: { report: SalesReport }) {
  return (
    <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-3 border-y border-line py-3 tabular-nums *:flex *:gap-2">
      <div>
        <dt className="text-ink-soft">Revenue</dt>
        <dd className="font-semibold">{formatMoney(report.revenueCents)}</dd>
      </div>
      <div>
        <dt className="text-ink-soft">Bonus for farms</dt>
        <dd className="font-semibold">−{formatMoney(report.bonusCents)}</dd>
      </div>
      <div>
        <dt className="text-ink-soft">{BRAND} keeps</dt>
        <dd className="font-semibold">{formatMoney(report.keptCents)}</dd>
      </div>
    </dl>
  );
}
