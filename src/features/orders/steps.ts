import type { OrderStatus } from '@/api/schemas';

/** The four steps of an order, in order. */
export const STEPS = ['pending', 'processing', 'shipped', 'delivered'] as const;

export const stepOf = (status: OrderStatus) => (status === 'cancelled' ? 0 : STEPS.indexOf(status) + 1);

type Words = { title: string; text: string };

export const WORDS: Record<OrderStatus, Words> = {
  pending: {
    title: 'We have your order',
    text: 'The store near you packs it soon. Until then you can still cancel it.',
  },
  processing: {
    title: 'The store packs your order',
    text: 'A driver near you brings it at the time you chose.',
  },
  shipped: { title: 'Your order is on its way', text: 'Please have the cash ready at the door.' },
  delivered: { title: 'Your order has arrived', text: 'We hope it tastes good. Tell us below how it was.' },
  cancelled: {
    title: 'This order was cancelled',
    text: 'Nothing will be delivered, and there is nothing to pay.',
  },
};
