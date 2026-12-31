import Link from 'next/link';
import { toQuery } from '@/api/client';
import type { Summary } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { Icon } from '@/ui/icon';

type Job = { key: keyof Summary; path: string; query?: Record<string, string>; one: string; many: string };

const JOBS: Job[] = [
  { key: 'pending', path: '/office/orders', one: 'new order to accept', many: 'new orders to accept' },
  { key: 'waitingForRun', path: '/office/runs/new', one: 'order needs a run', many: 'orders need a run' },
  {
    key: 'coming',
    path: '/office/transfers',
    query: { status: 'on-the-way' },
    one: 'load to count when it arrives',
    many: 'loads to count when they arrive',
  },
  { key: 'lowStock', path: '/office/stock', one: 'shelf runs low', many: 'shelves run low' },
  { key: 'waitingForApproval', path: '/office/products', one: 'product to check', many: 'products to check' },
  {
    key: 'waitingForGoods',
    path: '/office/transfers',
    query: { status: 'planned' },
    one: 'order waits for goods from another warehouse',
    many: 'orders wait for goods from another warehouse',
  },
  {
    key: 'driving',
    path: '/office/runs',
    query: { status: 'driving' },
    one: 'run on the road',
    many: 'runs on the road',
  },
];

type Props = { summary: Summary; warehouseId?: string | undefined };

/** What waits for the office, in the order in which it hurts to be late. A job with nothing in it stays, quietly. */
export function Jobs({ summary, warehouseId }: Props) {
  return (
    <ul className="max-w-2xl divide-y divide-line border-y border-line">
      {JOBS.map(({ key, path, query, one, many }) => {
        const count = summary[key];
        return (
          <li key={key}>
            <Link
              href={`${path}${toQuery({ ...query, warehouseId })}`}
              className="state flex min-h-14 items-center gap-4 px-2 py-2"
            >
              <span
                className={cx(
                  'min-w-10 text-right font-head font-bold text-title tabular-nums',
                  count === 0 && 'text-ink-soft',
                )}
              >
                {count}
              </span>
              <span className={cx('flex-1', count === 0 ? 'text-ink-soft' : 'font-semibold')}>
                {count === 1 ? one : many}
              </span>
              <Icon name="next" size={18} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
