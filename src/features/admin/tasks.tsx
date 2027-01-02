import type { Overview } from '@/api/platform-schemas';
import { formatMoney } from '@/lib/money';
import { type Task, TaskTiles } from '@/ui/task-tiles';

type Props = Pick<Overview, 'tasks' | 'ratings'>;

const tasksOf = ({ tasks, ratings }: Props): Task[] => [
  {
    ...{ icon: 'warning', count: tasks.orders, href: '#troubles', todo: 'Help', isAlarm: true },
    ...{ one: 'order is stuck', many: 'orders are stuck' },
  },
  {
    ...{ icon: 'paper', count: tasks.applications, href: '/admin/applications', todo: 'Read' },
    ...{ one: 'application to read', many: 'applications to read' },
  },
  {
    ...{
      icon: 'clock',
      count: tasks.expiring,
      href: '/admin/applications?view=expiring',
      todo: 'Ask for it',
    },
    ...{ one: 'document runs out soon', many: 'people with documents that run out' },
  },
  {
    ...{ icon: 'box', count: tasks.products, href: '/admin/products', todo: 'Check' },
    ...{ one: 'product to check', many: 'products to check' },
  },
  {
    ...{ icon: 'images', count: tasks.photos, href: '/admin/photos', todo: 'Check' },
    ...{ one: 'photo to check', many: 'photos to check' },
  },
  {
    ...{ icon: 'barn', count: tasks.offers, href: '/admin/products?view=offered', todo: 'See the offers' },
    ...{ one: 'offer waits for a farm', many: 'offers wait for a farm' },
  },
  {
    ...{ icon: 'star', count: ratings.low, href: '/admin/reviews?low=true', todo: 'Read' },
    ...{ one: 'unhappy review this week', many: 'unhappy reviews this week' },
  },
  {
    ...{ icon: 'coins', count: tasks.payouts, href: '/admin/payouts', todo: 'Pay' },
    ...{ one: 'payout to make', many: `payouts to make, ${formatMoney(tasks.payoutCents)}` },
  },
];

/** What waits for an admin. */
export const Tasks = (props: Props) => <TaskTiles tasks={tasksOf(props)} />;
