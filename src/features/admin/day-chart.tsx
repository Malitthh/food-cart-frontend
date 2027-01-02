'use client';

import { useEffect, useRef, useState } from 'react';
import type { SalesReport } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { formatPlainDay } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import { labelEvery, ticksAround } from './scale';

/** Until the chart knows how much room it has. */
const USUAL_WIDTH = 900;
const HEIGHT = 260;
const LEFT = 48;
/** A label like "12 Dec" and some air. */
const LABEL_WIDTH = 64;
const BOTTOM = 28;
const TOP = 10;
const CORNER = 4;

/** A bar from the zero line to its value, with round corners at the value only. It can also hang down. */
const barPath = (x: number, zero: number, end: number, width: number) => {
  const r = Math.min(CORNER, width / 2, Math.abs(zero - end));
  const near = end < zero ? end + r : end - r;
  const right = x + width;
  return `M${x} ${zero}V${near}Q${x} ${end} ${x + r} ${end}H${right - r}Q${right} ${end} ${right} ${near}V${zero}Z`;
};

/** The minus stands before the dollar, as on a bank statement. */
const tickText = (cents: number) => `${cents < 0 ? '−' : ''}$${Math.abs(cents) / 100}`;

const ordersText = (count: number) => `${count} ${count === 1 ? 'order' : 'orders'}`;

/** What is left for us, day by day. Pointing at a day reads it. The table below says the same without a mouse. */
export function DayChart({ days }: { days: SalesReport['byDay'] }) {
  const [active, setActive] = useState<number | null>(null);
  const [width, setWidth] = useState(USUAL_WIDTH);
  const figure = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!figure.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width || USUAL_WIDTH));
    observer.observe(figure.current);
    return () => observer.disconnect();
  }, []);
  const values = days.map((day) => day.revenueCents);
  const ticks = ticksAround(Math.min(0, ...values), Math.max(0, ...values));
  const top = ticks.at(-1) || 1;
  const low = ticks[0] ?? 0;
  const slot = (width - LEFT) / Math.max(1, days.length);
  const barWidth = Math.min(24, Math.max(2, slot - 2));
  const yOf = (cents: number) => TOP + (HEIGHT - BOTTOM - TOP) * ((top - cents) / (top - low));
  const every = labelEvery(days.length, Math.min(7, Math.floor((width - LEFT) / LABEL_WIDTH)));
  const day = active === null ? undefined : days[active];

  return (
    <figure ref={figure} className="m-0">
      <p aria-live="polite" className="mb-2 min-h-6 tabular-nums">
        {day ? (
          <>
            <strong>{formatPlainDay(day.day)}</strong> {formatMoney(day.revenueCents)},{' '}
            {ordersText(day.orders)}
          </>
        ) : (
          <span className="text-ink-soft">Point at a day to read it, or open the table below.</span>
        )}
      </p>
      <svg
        viewBox={`0 0 ${width} ${HEIGHT}`}
        height={HEIGHT}
        role="img"
        aria-label="What is left for us per day. The table below has the same numbers."
        onPointerLeave={() => setActive(null)}
        className="w-full rounded-sm"
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={LEFT} x2={width} y1={yOf(tick)} y2={yOf(tick)} className="stroke-line" />
            <text
              x={LEFT - 10}
              y={yOf(tick) + 4}
              textAnchor="end"
              className="fill-ink-soft text-[13px] tabular-nums"
            >
              {tickText(tick)}
            </text>
          </g>
        ))}
        {days.map(({ day: name, revenueCents }, index) => {
          const x = LEFT + index * slot;
          const isDim = active !== null && active !== index;
          return (
            <g key={name}>
              {revenueCents !== 0 && (
                <path
                  d={barPath(x + (slot - barWidth) / 2, yOf(0), yOf(revenueCents), barWidth)}
                  className={cx(revenueCents > 0 ? 'fill-chart' : 'fill-error', isDim && 'opacity-45')}
                />
              )}
              {index % every === 0 && (
                <text
                  x={x + slot / 2}
                  y={HEIGHT - 8}
                  textAnchor="middle"
                  className="fill-ink-soft text-[13px]"
                >
                  {formatPlainDay(name)}
                </text>
              )}
              <rect
                x={x}
                y={0}
                width={slot}
                height={HEIGHT}
                fill="transparent"
                onPointerEnter={() => setActive(index)}
              />
            </g>
          );
        })}
      </svg>
      <details data-testid="day-details" className="mt-3">
        <summary data-testid="day-details-toggle" className="w-fit rounded-sm font-semibold text-primary">
          Show the days as a table
        </summary>
        <table id="day-table" data-testid="day-table" className="mt-3 w-full max-w-md tabular-nums">
          <thead>
            <tr className="border-b border-outline text-left">
              <th scope="col">Day</th>
              <th scope="col" className="text-right">
                Orders
              </th>
              <th scope="col" className="text-right">
                Left for us
              </th>
            </tr>
          </thead>
          <tbody>
            {days.map((entry) => (
              <tr data-testid="day-row" data-id={entry.day} key={entry.day} className="border-b border-line">
                <th scope="row" className="py-1 text-left font-normal">
                  {formatPlainDay(entry.day)}
                </th>
                <td className="text-right">{entry.orders}</td>
                <td className="text-right">{formatMoney(entry.revenueCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
