import type { Metadata } from 'next';
import Link from 'next/link';
import { getApi, orNotFound, requireRole } from '@/api/server';
import { OrderArrival } from '@/features/orders/arrival';
import { Bill } from '@/features/orders/bill';
import { BuyAgain } from '@/features/orders/buy-again-button';
import { CancelOrder } from '@/features/orders/cancel-button';
import { LiveOrder } from '@/features/orders/live-order';
import { OrderProgress } from '@/features/orders/progress';
import { OrderRatings } from '@/features/ratings/order-ratings';
import { formatDay } from '@/lib/dates';
import type { RawParams } from '@/lib/params';

export const metadata: Metadata = { title: 'Your order' };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<RawParams> };

export default async function OrderPage({ params, searchParams }: Props) {
  const { id } = await params;
  const visitor = await requireRole(['customer', 'restaurant']);
  const api = await getApi();
  const order = await orNotFound(api.order(id));
  const ratings = order.status === 'delivered' ? await api.orderRatings(id) : null;
  const now = new Date();
  const isNew = (await searchParams).placed === 'yes' && order.status === 'pending';

  return (
    <div className="wrap pt-8">
      <p>
        <Link data-testid="back-link" href="/orders" className="font-semibold text-primary hover:underline">
          My orders
        </Link>
      </p>
      <div className="mt-2 mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="page-title" data-testid="page-title" className="text-title">
            Order {order.number}
          </h1>
          <p data-testid="order-date" className="text-ink-soft">
            Placed on {formatDay(order.createdAt)}
          </p>
        </div>
        {order.status === 'pending' && <CancelOrder id={order.id} number={order.number} />}
      </div>
      {isNew && <OrderArrival order={order} name={visitor.name} />}
      <LiveOrder id={order.id} status={order.status} trip={order.trip} />
      <OrderProgress order={order} now={now} />
      <div className="mt-10 grid gap-10">
        {ratings && <OrderRatings orderId={order.id} ratings={ratings} />}
        <Bill order={order} now={now} />
        <BuyAgain items={order.items} />
      </div>
    </div>
  );
}
