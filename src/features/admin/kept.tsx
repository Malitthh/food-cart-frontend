import type { SalesReport } from '@/api/schemas';
import { BRAND } from '@/lib/brand';
import { formatMoney } from '@/lib/money';
import { shareText } from '@/lib/shares';

/** From what buyers paid to what is left. Wages and rent still go off that, and the shop does not know them. */
export function Kept({ report }: { report: SalesReport }) {
  const rows = [
    { name: `Left for ${BRAND}`, text: formatMoney(report.revenueCents) },
    { name: 'Bonus for farms', text: `−${formatMoney(report.bonusCents)}` },
    { name: `${BRAND} keeps`, text: formatMoney(report.keptCents) },
    { name: 'That is', text: shareText(report.keptCents, report.paidCents) },
  ];
  return (
    <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-3 border-y border-line py-3 tabular-nums *:flex *:gap-2">
      {rows.map(({ name, text }) => (
        <div key={name}>
          <dt className="text-ink-soft">{name}</dt>
          <dd className="font-semibold">{text}</dd>
        </div>
      ))}
    </dl>
  );
}
