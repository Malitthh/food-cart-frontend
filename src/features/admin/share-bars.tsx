import { formatMoney } from '@/lib/money';

type Row = { name: string; cents: number; note?: string };

/** Bars that are also a table: the name and the number stand beside each bar, so nothing depends on the drawing. */
export function ShareBars({ caption, heading, rows }: { caption: string; heading: string; rows: Row[] }) {
  const highest = Math.max(...rows.map((row) => row.cents), 1);
  return (
    <table data-testid="share-table" className="w-full">
      <caption className="mb-3 text-left font-head text-heading font-bold">{caption}</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">{heading}</th>
          <th scope="col">Amount</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ name, cents, note }) => (
          <tr data-testid="share-row" key={name}>
            <th scope="row" className="pt-2 pb-3 text-left font-semibold wrap-anywhere">
              {name}
              {note && <span className="font-normal text-ink-soft">, {note}</span>}
              <span aria-hidden="true" className="mt-1.5 block h-2.5">
                <span
                  className="block h-full min-w-0.5 rounded-r-[4px] bg-chart"
                  style={{ width: `${(cents / highest) * 100}%` }}
                />
              </span>
            </th>
            <td className="w-28 pt-2 text-right align-top font-semibold tabular-nums">
              {formatMoney(cents)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
