import type { SalesReport } from '@/api/schemas';
import { BRAND } from '@/lib/brand';
import { formatMoney } from '@/lib/money';
import { shareText } from '@/lib/shares';

/** From what buyers paid to what is left. Wages and rent still go off that, and the shop does not know them. */
export function Kept({ report }: { report: SalesReport }) {
  const rows = [
    { key: 'left', name: `Left for ${BRAND}`, text: formatMoney(report.revenueCents) },
    { key: 'bonus', name: 'Bonus for farms', text: `−${formatMoney(report.bonusCents)}` },
    { key: 'keeps', name: `${BRAND} keeps`, text: formatMoney(report.keptCents) },
    { key: 'share', name: 'That is', text: shareText(report.keptCents, report.paidCents) },
  ];
  return (
    <dl
      data-testid="kept-sums"
      className="mt-8 flex flex-wrap gap-x-10 gap-y-3 border-y border-line py-3 tabular-nums *:flex *:gap-2"
    >
      {rows.map(({ key, name, text }) => (
        <div key={key}>
          <dt className="text-ink-soft">{name}</dt>
          <dd data-testid={`kept-${key}`} className="font-semibold">
            {text}
          </dd>
        </div>
      ))}
    </dl>
  );
}
