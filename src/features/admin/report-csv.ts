import type { SalesReport } from '@/api/schemas';
import { toCsv } from '@/lib/csv';
import { CATEGORY_NAMES } from '@/lib/labels';
import { moneyForInput } from '@/lib/money';

/** The whole report as one sheet: a column says which part a row belongs to, so it can be filtered. */
export function reportCsv(report: SalesReport): string {
  return toCsv([
    ['Part', 'Name', 'Count', 'Income AUD'],
    ...report.byDay.map((row) => ['Day', row.day, row.orders, moneyForInput(row.incomeCents)]),
    ...report.byCategory.map((row) => [
      'Category',
      CATEGORY_NAMES[row.category],
      '',
      moneyForInput(row.incomeCents),
    ]),
    ...report.topProducts.map((row) => ['Product', row.name, row.quantity, moneyForInput(row.incomeCents)]),
  ]);
}
