'use client';

import { useState } from 'react';
import { cx } from '@/lib/cx';
import { formatMoney } from '@/lib/money';
import { type Part, percentsOf, percentText, sumOf } from '@/lib/shares';
import { BigMoney } from '@/ui/big-money';
import { arcsOf, RADIUS, SIZE, WIDTH } from './ring';

type Props = {
  title: string;
  /** What the parts are, for the table. */
  heading: string;
  parts: Part[];
  /** Below the sum in the middle of the ring. */
  unit: string;
  /** Instead of the ring when there is nothing to show. */
  empty: string;
};

/** Parts of a whole. The table says everything; the ring shows it at a glance and stays silent for screen readers. */
export function RingChart({ title, heading, parts, unit, empty }: Props) {
  const [active, setActive] = useState<number>();
  const total = sumOf(parts);
  const percents = percentsOf(parts);
  const textOf = (index: number) => percentText(percents[index] ?? 0, parts[index]?.cents ?? 0);
  const part = active === undefined ? undefined : parts[active];

  return (
    <section data-testid="ring-chart" aria-label={title} className="ring-card">
      <h2 className="text-heading">{title}</h2>
      {total === 0 ? (
        <p className="mt-2 text-ink-soft">{empty}</p>
      ) : (
        <div className="ring-parts" onPointerLeave={() => setActive(undefined)}>
          <div aria-hidden="true" className="share-ring">
            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
              {arcsOf(parts).map(({ index, dash, offset }) => (
                // biome-ignore lint/a11y/noStaticElementInteractions: the names in the table do the same by keyboard
                <circle
                  key={parts[index]?.name}
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  stroke={`var(--chart-${index + 1})`}
                  strokeWidth={WIDTH}
                  strokeDasharray={dash}
                  strokeDashoffset={offset}
                  transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
                  className={cx('ring-part', active !== undefined && active !== index && 'is-faded')}
                  onPointerEnter={() => setActive(index)}
                  onClick={() => setActive(index)}
                />
              ))}
            </svg>
            <p className="share-middle">
              <BigMoney cents={part?.cents ?? total} className="text-[1.625rem]" />
              <span>{part?.name ?? unit}</span>
              {active !== undefined && <span>{textOf(active)}</span>}
            </p>
          </div>
          <table data-testid="ring-table" className="ring-table">
            <thead className="sr-only">
              <tr>
                <th scope="col">{heading}</th>
                <th scope="col">Amount</th>
                <th scope="col">Share</th>
              </tr>
            </thead>
            <tbody>
              {parts.map(({ name, cents }, index) => (
                <tr
                  data-testid="ring-row"
                  key={name}
                  className={active === index ? 'is-active' : undefined}
                  onPointerEnter={() => setActive(index)}
                >
                  <th scope="row">
                    <button
                      data-testid="ring-part-button"
                      type="button"
                      onFocus={() => setActive(index)}
                      onBlur={() => setActive(undefined)}
                      onClick={() => setActive(index)}
                    >
                      <span
                        aria-hidden="true"
                        className="ring-mark"
                        style={{ background: `var(--chart-${index + 1})` }}
                      />
                      {name}
                    </button>
                  </th>
                  <td>{formatMoney(cents)}</td>
                  <td>{textOf(index)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
