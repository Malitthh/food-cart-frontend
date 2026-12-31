import type { OrderStatus } from '@/api/schemas';

/** The four steps of an order, in order. */
export const STEPS = ['pending', 'processing', 'shipped', 'delivered'] as const;

export const stepOf = (status: OrderStatus) => (status === 'cancelled' ? 0 : STEPS.indexOf(status) + 1);

type Words = { title: string; text: string };

export const WORDS: Record<OrderStatus, Words> = {
  pending: {
    title: 'We have your order',
    text: 'We start packing soon. Until then you can still cancel it.',
  },
  processing: { title: 'We are packing your order', text: 'Next it goes on a vehicle.' },
  shipped: { title: 'Your order is on its way', text: 'Please have the cash ready at the door.' },
  delivered: { title: 'Your order has arrived', text: 'Thank you. We hope it tastes good.' },
  cancelled: {
    title: 'This order was cancelled',
    text: 'Nothing will be delivered, and there is nothing to pay.',
  },
};
