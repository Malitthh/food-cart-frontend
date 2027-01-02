import type { SalesReport } from '@/api/schemas';
import { BRAND } from '@/lib/brand';
import { toCsv } from '@/lib/csv';
import { CATEGORY_NAMES } from '@/lib/labels';
import { moneyForInput } from '@/lib/money';

/** The whole report as one sheet: a column says which part a row belongs to, so it can be filtered. */
export function reportCsv(report: SalesReport): string {
  const amount = (name: string, cents: number) => ['Money', name, '', '', '', moneyForInput(cents)];
  const row = (part: string, name: string, count: number | '', goods: number, revenue?: number) => [
    part,
    name,
    count,
    moneyForInput(goods),
    revenue === undefined ? '' : moneyForInput(revenue),
    '',
  ];
  return toCsv([
    ['Part', 'Name', 'Count', 'Food sold AUD', `Left for ${BRAND} AUD`, 'Amount AUD'],
    row('Total', '', report.orders, report.goodsCents, report.revenueCents),
    amount('Buyers paid', report.paidCents),
    amount('Farms', report.farmersCents),
    amount('Stores', report.storesCents),
    amount('Drivers', report.driversCents),
    amount('Bonus for farms', report.bonusCents),
    amount(`${BRAND} keeps`, report.keptCents),
    ...report.byDay.map((day) => row('Day', day.day, day.orders, day.goodsCents, day.revenueCents)),
    ...report.byWarehouse.map((entry) => row('Store', entry.name, entry.orders, entry.goodsCents)),
    ...report.byCategory.map((entry) =>
      row('Category', CATEGORY_NAMES[entry.category], '', entry.goodsCents),
    ),
    ...report.topFarms.map((entry) => row('Farm', entry.name, '', entry.goodsCents)),
    ...report.topProducts.map((entry) => row('Product', entry.name, entry.quantity, entry.goodsCents)),
  ]);
}
