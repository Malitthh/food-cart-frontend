import type { Metadata } from 'next';
import Link from 'next/link';
import { getApi, orNotFound, requireRole } from '@/api/server';
import { Bill } from '@/features/orders/bill';
import { BuyAgain } from '@/features/orders/buy-again-button';
import { CancelOrder } from '@/features/orders/cancel-button';
import { LiveOrder } from '@/features/orders/live-order';
import { OrderProgress } from '@/features/orders/progress';
import { formatDay } from '@/lib/dates';
import type { RawParams } from '@/lib/params';
import { Notice } from '@/ui/notice';

export const metadata: Metadata = { title: 'Your order' };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<RawParams> };

export default async function OrderPage({ params, searchParams }: Props) {
  const { id } = await params;
  await requireRole(['customer'], `/orders/${id}`);
  const order = await orNotFound((await getApi()).order(id));
  const now = new Date();
  const isNew = (await searchParams).placed === 'yes' && order.status === 'pending';

  return (
    <div className="wrap max-w-6xl pt-8">
      <p>
        <Link href="/orders" className="font-semibold text-primary hover:underline">
          My orders
        </Link>
      </p>
      <div className="mt-2 mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-title">Order {order.number}</h1>
          <p className="text-ink-soft">Placed on {formatDay(order.createdAt)}</p>
        </div>
        {order.status === 'pending' && <CancelOrder id={order.id} number={order.number} />}
      </div>
      {isNew && (
        <Notice kind="good" className="mb-6">
          Thank you. Your order is in. Keep the number {order.number} if you want to ask about it.
        </Notice>
      )}
      <LiveOrder id={order.id} status={order.status} />
      <OrderProgress order={order} now={now} />
      <div className="mt-10 grid gap-10">
        <Bill order={order} now={now} />
        <BuyAgain items={order.items} />
      </div>
    </div>
  );
}
