'use client';

import { useEffect, useRef, useState } from 'react';
import type { SalesReport } from '@/api/schemas';
import { formatPlainDay } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import { labelEvery, ticksFor } from './scale';

/** Until the chart knows how much room it has. */
const USUAL_WIDTH = 900;
const HEIGHT = 260;
const LEFT = 48;
/** A label like "12 Dec" and some air. */
const LABEL_WIDTH = 64;
const BOTTOM = 28;
const TOP = 10;
const CORNER = 4;

/** A bar with round corners on top only: it stands on the zero line. */
const barPath = (x: number, y: number, width: number, height: number) => {
  const r = Math.min(CORNER, width / 2, height);
  const base = y + height;
  const right = x + width;
  return `M${x} ${base}V${y + r}Q${x} ${y} ${x + r} ${y}H${right - r}Q${right} ${y} ${right} ${y + r}V${base}Z`;
};

const ordersText = (count: number) => `${count} ${count === 1 ? 'order' : 'orders'}`;

/** Revenue per day. Pointing at a day reads it. The table below says the same without a mouse. */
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
  const ticks = ticksFor(Math.max(...days.map((day) => day.revenueCents), 0));
  const top = ticks.at(-1) || 1;
  const slot = (width - LEFT) / Math.max(1, days.length);
  const barWidth = Math.min(24, Math.max(2, slot - 2));
  const yOf = (cents: number) => TOP + (HEIGHT - BOTTOM - TOP) * (1 - cents / top);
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
        aria-label="Revenue per day. The table below has the same numbers."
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
              {`$${tick / 100}`}
            </text>
          </g>
        ))}
        {days.map(({ day: name, revenueCents }, index) => {
          const x = LEFT + index * slot;
          const y = yOf(revenueCents);
          const isDim = active !== null && active !== index;
          return (
            <g key={name}>
              {revenueCents > 0 && (
                <path
                  d={barPath(x + (slot - barWidth) / 2, y, barWidth, HEIGHT - BOTTOM - y)}
                  className={isDim ? 'fill-chart opacity-45' : 'fill-chart'}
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
      <details className="mt-3">
        <summary className="w-fit rounded-sm font-semibold text-primary">Show the days as a table</summary>
        <table className="mt-3 w-full max-w-md tabular-nums">
          <thead>
            <tr className="border-b border-outline text-left">
              <th scope="col">Day</th>
              <th scope="col" className="text-right">
                Orders
              </th>
              <th scope="col" className="text-right">
                Revenue
              </th>
            </tr>
          </thead>
          <tbody>
            {days.map((entry) => (
              <tr key={entry.day} className="border-b border-line">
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
