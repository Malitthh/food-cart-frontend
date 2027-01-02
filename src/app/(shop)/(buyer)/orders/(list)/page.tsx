import type { Metadata } from 'next';
import Link from 'next/link';
import type { Order } from '@/api/schemas';
import { getApi } from '@/api/server';
import { ListOrCalendar } from '@/features/calendar/list-or-calendar';
import { StepLine } from '@/features/orders/step-line';
import { stepOf, WORDS } from '@/features/orders/steps';
import { formatDay } from '@/lib/dates';
import { timeInSentence } from '@/lib/delivery';
import { formatMoney } from '@/lib/money';
import { pageParam, type RawParams } from '@/lib/params';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { Photo } from '@/ui/photo';

export const metadata: Metadata = { title: 'My orders' };

const PICTURES_SHOWN = 4;

function OrderRow({ order, now }: { order: Order; now: Date }) {
  const isOpen = order.status !== 'delivered' && order.status !== 'cancelled';
  const names = order.items.map((line) => line.name).join(', ');
  return (
    <li
      data-testid="order-card"
      data-id={order.id}
      data-status={order.status}
      className="order-card relative grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-1 py-5"
    >
      <div className="min-w-0">
        <StepLine done={stepOf(order.status)} />
        <h2 className="mt-2 text-heading">
          <Link data-testid="order-card-link" href={`/orders/${order.id}`} className="cover-link">
            {WORDS[order.status].title}
          </Link>
        </h2>
        <p className="text-ink-soft tabular-nums">
          <span className="whitespace-nowrap">
            <span data-testid="order-number">{order.number}</span>,
          </span>{' '}
          {formatMoney(order.totalCents)},{' '}
          <span className="whitespace-nowrap">
            {isOpen
              ? `comes ${timeInSentence(order.delivery, now)}`
              : `ordered on ${formatDay(order.createdAt)}`}
          </span>
        </p>
        <p data-testid="order-card-products" className="truncate text-[0.9375rem] text-ink-soft">
          {names}
        </p>
      </div>
      <div className="hidden gap-2 sm:flex">
        {order.items.slice(0, PICTURES_SHOWN).map((line) => (
          <Photo
            key={line.productId}
            image={line.image}
            photoId={line.photoId}
            sizes="56px"
            className="size-14 rounded-md"
          />
        ))}
      </div>
    </li>
  );
}

export default async function OrdersPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const { data, page, pageSize, total } = await (
    await getApi()
  ).orders({
    page: pageParam((await searchParams).page),
  });
  const now = new Date();
  return (
    <div className="wrap pt-8">
      <PageHead title="My orders">
        <ListOrCalendar path="/orders" />
      </PageHead>
      {data.length === 0 ? (
        <Empty
          icon="receipt"
          title="No orders yet"
          action={
            <ButtonLink data-testid="to-products" href="/products">
              Start with some fruit
            </ButtonLink>
          }
        >
          Your first order will show up here, with every step on its way.
        </Empty>
      ) : (
        <ul data-testid="order-list" className="divide-y divide-line">
          {data.map((order) => (
            <OrderRow key={order.id} order={order} now={now} />
          ))}
        </ul>
      )}
      <Pager page={page} pageSize={pageSize} total={total} hrefOf={(next) => `/orders?page=${next}`} />
    </div>
  );
}
