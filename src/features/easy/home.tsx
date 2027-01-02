import Link from 'next/link';
import { CATEGORIES, type Order, type User } from '@/api/schemas';
import { getApi } from '@/api/server';
import { BuyAgain } from '@/features/orders/buy-again-button';
import { WORDS } from '@/features/orders/steps';
import { hrefFor } from '@/features/shop/links';
import { timeInSentence } from '@/lib/delivery';
import { CATEGORY_NAMES } from '@/lib/labels';
import { readFilters } from '@/lib/params';
import { ButtonLink } from '@/ui/button';
import { Icon } from '@/ui/icon';

const STEPS = [
  'Press a kind of food below.',
  'Press “Add” on what you want.',
  'Open your basket and choose the day. You pay at your door.',
];
const isOpen = ({ status }: Order) => status !== 'delivered' && status !== 'cancelled';
const namesOf = ({ items }: Order) => items.map(({ name, quantity }) => `${quantity} ${name}`).join(', ');

/** What a person most likely came for: where the food is, or the same again. */
function LastOrder({ orders, now }: { orders: Order[]; now: Date }) {
  const open = orders.find(isOpen);
  const last = orders.find(({ status }) => status === 'delivered');
  return (
    <>
      {open && (
        <section data-testid="open-section" aria-labelledby="open" className="easy-box">
          <h2 id="open" className="text-heading">
            {WORDS[open.status].title}
          </h2>
          <p className="mt-1 mb-4">It comes {timeInSentence(open.delivery, now)}.</p>
          <ButtonLink data-testid="open-order" href={`/orders/${open.id}`} icon="van">
            See where it is
          </ButtonLink>
        </section>
      )}
      {last && (
        <section data-testid="again-section" aria-labelledby="again" className="easy-box">
          <h2 id="again" className="text-heading">
            The same as last time?
          </h2>
          <p className="mt-1 mb-4">{namesOf(last)}</p>
          <BuyAgain items={last.items} />
        </section>
      )}
    </>
  );
}

/** The first page of the Easy view. Three steps in words, then the kinds of food as large buttons. */
export async function EasyHome({ visitor }: { visitor: User | null }) {
  const orders = visitor ? (await (await getApi()).orders({ page: 1 })).data : [];
  const none = readFilters({});
  return (
    <div className="wrap grid max-w-4xl gap-8 pt-8">
      <h1 id="page-title" data-testid="page-title" className="text-title">
        {visitor ? `Hello ${visitor.name.split(' ')[0]}` : 'Hello'}
      </h1>
      <LastOrder orders={orders} now={new Date()} />
      <section data-testid="how-section" aria-labelledby="how">
        <h2 id="how" className="mb-3 text-heading">
          How to order
        </h2>
        <ol className="grid gap-3">
          {STEPS.map((step, index) => (
            <li data-testid="how-step" key={step} className="flex items-start gap-3">
              <span aria-hidden="true" className="easy-number">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </section>
      <section data-testid="food-section" aria-labelledby="food">
        <h2 id="food" className="mb-3 text-heading">
          What would you like?
        </h2>
        <ul data-testid="category-list" className="easy-groups">
          {CATEGORIES.map((category) => (
            <li data-testid="category" key={category}>
              <Link
                data-testid="category-link"
                data-id={category}
                href={hrefFor(none, { category })}
                className="easy-group state"
              >
                <Icon name={category} size={34} />
                {CATEGORY_NAMES[category]}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
