import Link from 'next/link';
import { cx } from '@/lib/cx';
import { Icon, type IconName } from './icon';

export type Task = {
  key: string;
  icon: IconName;
  count: number;
  one: string;
  many: string;
  href: string;
  /** What somebody does there. Without it the tile only informs. */
  todo?: string;
  isAlarm?: boolean;
};

/** What waits, as tiles of one size. Where nothing waits the tile stays, quietly, so each one keeps its place. */
export const TaskTiles = ({ tasks }: { tasks: Task[] }) => (
  <ul className="task-tiles">
    {tasks.map(({ key, icon, count, one, many, href, todo, isAlarm }) => (
      <li data-testid="task-item" key={key}>
        <Link
          href={href}
          data-testid="task"
          data-id={key}
          className={cx(
            'task-tile state',
            !todo && 'is-news',
            isAlarm && count > 0 && 'is-alarm',
            count === 0 && 'is-quiet',
          )}
        >
          <span className="flex items-center justify-between">
            <span
              data-testid="task-count"
              className="font-head text-title leading-none font-bold tabular-nums"
            >
              {count}
            </span>
            <Icon name={icon} size={24} />
          </span>
          <span className="leading-snug">{count === 1 ? one : many}</span>
          <span className="task-todo">
            {count === 0 ? 'All done' : (todo ?? 'See them')}
            {count > 0 && <Icon name="next" size={14} />}
          </span>
        </Link>
      </li>
    ))}
  </ul>
);
