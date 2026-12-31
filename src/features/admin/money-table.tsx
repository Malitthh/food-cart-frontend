import type { SalesReport } from '@/api/schemas';
import { BRAND } from '@/lib/brand';
import { formatMoney } from '@/lib/money';

/** How the revenue adds up. The last line is what is left before wages and petrol, which the shop does not know. */
export function MoneyTable({ report }: { report: SalesReport }) {
  const rows = [
    ['Share of the food', report.shareCents],
    ['Delivery', report.deliveryCents],
    ['Bringing food between warehouses', report.transferCents],
    [`${BRAND} Plus`, report.plusCents],
  ] as const;
  const line = 'border-t border-line py-2';
  return (
    <table className="w-full tabular-nums">
      <caption className="mb-3 text-left font-head text-heading font-bold">Where it comes from</caption>
      <tbody>
        {rows.map(([name, cents]) => (
          <tr key={name}>
            <th scope="row" className={`${line} text-left font-normal`}>
              {name}
            </th>
            <td className={`${line} text-right`}>{formatMoney(cents)}</td>
          </tr>
        ))}
        <tr className="font-bold">
          <th scope="row" className="border-t border-outline py-2 text-left">
            Revenue
          </th>
          <td className="border-t border-outline py-2 text-right">{formatMoney(report.revenueCents)}</td>
        </tr>
        <tr>
          <th scope="row" className={`${line} text-left font-normal`}>
            Bonus for farms
          </th>
          <td className={`${line} text-right`}>−{formatMoney(report.bonusCents)}</td>
        </tr>
        <tr className="font-bold">
          <th scope="row" className="border-t border-outline py-2 text-left">
            {BRAND} keeps
          </th>
          <td className="border-t border-outline py-2 text-right">{formatMoney(report.keptCents)}</td>
        </tr>
      </tbody>
    </table>
  );
}
