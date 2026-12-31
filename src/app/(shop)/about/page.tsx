import type { Metadata } from 'next';
import { BRAND } from '@/lib/brand';
import { DELIVERY_CENTS, FREE_DELIVERY_FROM_CENTS, formatMoney } from '@/lib/money';

export const metadata: Metadata = { title: 'How it works' };

const REPO = 'https://github.com/Malitthh/food-cart-frontend';

const ANSWERS = [
  {
    question: 'What does delivery cost?',
    answer: `${formatMoney(DELIVERY_CENTS)}. From ${formatMoney(FREE_DELIVERY_FROM_CENTS)} of goods it is free.`,
  },
  {
    question: 'How do I pay?',
    answer: 'In cash, when the food is at your door. The shop never asks for a card.',
  },
  {
    question: 'Can I cancel?',
    answer: 'Yes, until we start packing. The button is on the page of your order.',
  },
  {
    question: 'Who sells the food?',
    answer: 'Suppliers add their products, and our staff check each one before it is in the shop.',
  },
];

export default function AboutPage() {
  return (
    <div className="wrap max-w-3xl pt-10">
      <h1 className="text-title">How it works</h1>
      <dl className="mt-6 grid gap-6">
        {ANSWERS.map(({ question, answer }) => (
          <div key={question}>
            <dt className="font-head text-heading font-bold">{question}</dt>
            <dd className="mt-1 text-ink-soft">{answer}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-12 text-heading">This is a practice project</h2>
      <p className="mt-2 text-ink-soft">
        {BRAND} is made to learn from. No food is sold, and the people, suppliers and orders are made up. The
        code is open:{' '}
        <a href={REPO} className="font-semibold text-primary underline">
          read it on GitHub
        </a>
        . The food photographs come from Wikimedia Commons and Openverse, under licences that allow this use.{' '}
        <a
          href={`${REPO}/blob/main/public/pictures/CREDITS.md`}
          className="font-semibold text-primary underline"
        >
          Who took them
        </a>
        .
      </p>
    </div>
  );
}
