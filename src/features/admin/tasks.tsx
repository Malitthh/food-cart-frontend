import type { Overview } from '@/api/platform-schemas';
import { formatMoney } from '@/lib/money';
import { type Task, TaskTiles } from '@/ui/task-tiles';

type Props = Pick<Overview, 'tasks' | 'ratings'>;

const tasksOf = ({ tasks, ratings }: Props): Task[] => [
  {
    ...{ icon: 'warning', count: tasks.orders, href: '#troubles', todo: 'Help', isAlarm: true },
    ...{ key: 'orders', one: 'order is stuck', many: 'orders are stuck' },
  },
  {
    ...{ icon: 'paper', count: tasks.applications, href: '/admin/applications', todo: 'Read' },
    ...{ key: 'applications', one: 'application to read', many: 'applications to read' },
  },
  {
    ...{
      icon: 'clock',
      count: tasks.expiring,
      href: '/admin/applications?view=expiring',
      todo: 'Ask for it',
    },
    ...{ key: 'expiring', one: 'document runs out soon', many: 'people with documents that run out' },
  },
  {
    ...{ icon: 'box', count: tasks.products, href: '/admin/products', todo: 'Check' },
    ...{ key: 'products', one: 'product to check', many: 'products to check' },
  },
  {
    ...{ icon: 'images', count: tasks.photos, href: '/admin/photos', todo: 'Check' },
    ...{ key: 'photos', one: 'photo to check', many: 'photos to check' },
  },
  {
    ...{
      icon: 'barn',
      count: tasks.offers,
      href: '/admin/products?view=offered',
      todo: 'See the offers',
    },
    ...{ key: 'offers', one: 'offer waits for a farm', many: 'offers wait for a farm' },
  },
  {
    ...{ icon: 'star', count: ratings.low, href: '/admin/reviews?low=true', todo: 'Read' },
    ...{ key: 'reviews', one: 'unhappy review this week', many: 'unhappy reviews this week' },
  },
  {
    ...{ icon: 'coins', count: tasks.payouts, href: '/admin/payouts', todo: 'Pay' },
    ...{ key: 'payouts', one: 'payout to make', many: `payouts to make, ${formatMoney(tasks.payoutCents)}` },
  },
];

/** What waits for an admin. */
export const Tasks = (props: Props) => <TaskTiles tasks={tasksOf(props)} />;
