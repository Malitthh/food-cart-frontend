import { toQuery } from '@/api/client';
import type { Summary } from '@/api/schemas';
import { type Task, TaskTiles } from '@/ui/task-tiles';

type Props = { summary: Summary; warehouseId?: string | undefined };

/** What waits in a store, in the order in which it hurts to be late. Below it what is on its way by itself. */
export function Jobs({ summary, warehouseId }: Props) {
  const hrefOf = (path: string, query = {}) => `/store/${path}${toQuery({ ...query, warehouseId })}`;
  const todo: Task[] = [
    {
      ...{ icon: 'receipt', count: summary.pending, href: hrefOf('orders'), todo: 'Accept' },
      ...{ one: 'new order', many: 'new orders' },
    },
    {
      ...{ icon: 'wheel', count: summary.waitingForRun, href: hrefOf('runs/new'), todo: 'Plan a run' },
      ...{ one: 'order without a driver', many: 'orders without a driver' },
    },
    {
      ...{ icon: 'box', count: summary.coming, todo: 'Count' },
      href: hrefOf('transfers', { status: 'on-the-way' }),
      ...{ one: 'load on its way to you', many: 'loads on their way to you' },
    },
    {
      ...{ icon: 'warehouse', count: summary.lowStock, href: hrefOf('stock'), todo: 'Fill up' },
      ...{ one: 'shelf runs low', many: 'shelves run low' },
    },
  ];
  const moving: Task[] = [
    {
      ...{ icon: 'check', count: summary.processing, href: hrefOf('orders', { status: 'processing' }) },
      ...{ one: 'order accepted', many: 'orders accepted' },
    },
    {
      ...{ icon: 'transfer', count: summary.waitingForGoods },
      href: hrefOf('transfers', { status: 'planned' }),
      ...{ one: 'order waits for food from another store', many: 'orders wait for food from another store' },
    },
    {
      ...{ icon: 'van', count: summary.driving, href: hrefOf('runs', { status: 'driving' }) },
      ...{ one: 'run on the road', many: 'runs on the road' },
    },
    {
      ...{ icon: 'home', count: summary.shipped, href: hrefOf('orders', { status: 'shipped' }) },
      ...{ one: 'order close to its door', many: 'orders close to their door' },
    },
  ];
  return (
    <div className="grid gap-9">
      <section aria-labelledby="todo">
        <h2 id="todo" className="mb-3 text-heading">
          To do
        </h2>
        <TaskTiles tasks={todo} />
      </section>
      <section aria-labelledby="moving">
        <h2 id="moving" className="mb-3 text-heading">
          On the move
        </h2>
        <TaskTiles tasks={moving} />
      </section>
    </div>
  );
}
