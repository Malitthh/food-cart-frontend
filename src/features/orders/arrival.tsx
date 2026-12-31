import type { CSSProperties } from 'react';
import type { Order } from '@/api/schemas';
import { Cart, turnOver } from '@/ui/cart';
import { Photo } from '@/ui/photo';

const CART_PX = 176;
/** The way of the movement `roll-in` in motion.css. */
const WAY_PX = 216;

/** Where each piece lies in the cart, from the first that falls in to the last. The later ones lie in front. */
const PLACES = [
  { left: 2.7, bottom: 6.5, turn: -14 },
  { left: 5.9, bottom: 6.6, turn: 10 },
  { left: 4.4, bottom: 7.6, turn: 4 },
  { left: 3.2, bottom: 5.6, turn: 12 },
  { left: 5.6, bottom: 5.5, turn: -8 },
];

type Props = { order: Pick<Order, 'number' | 'items'>; name: string };

/** Says that the order is in. The food in the cart is the food of this order. */
export function OrderArrival({ order, name }: Props) {
  const food = order.items.slice(0, PLACES.length);
  const style = {
    '--turn': `${turnOver(WAY_PX, CART_PX)}rad`,
    '--pieces': food.length,
  } as CSSProperties;
  return (
    <section
      aria-labelledby="arrived"
      style={style}
      className="mb-6 flex flex-wrap items-center gap-x-10 gap-y-5 rounded-lg bg-surface-low px-5 py-6 sm:px-8"
    >
      <div aria-hidden="true" className="arrival">
        <div className="cart-in absolute inset-0">
          {food.map((item, index) => {
            const { left, bottom, turn } = PLACES[index] ?? { left: 0, bottom: 0, turn: 0 };
            const place = { '--at': index, left: `${left}rem`, bottom: `${bottom}rem` } as CSSProperties;
            return (
              <div key={item.productId} className="arrival-food" style={place}>
                <div style={{ rotate: `${turn}deg` }}>
                  <Photo image={item.image} sizes="80px" eager className="w-full bg-transparent" />
                </div>
              </div>
            );
          })}
          <Cart width={CART_PX} className="arrival-cart" />
        </div>
      </div>
      <div role="status">
        <h2 id="arrived" className="text-title">
          Thank you, {name.split(' ')[0]}
        </h2>
        <p className="arrival-words mt-1 text-lg">
          Your order is in. Its number is <strong className="tabular-nums">{order.number}</strong>.
        </p>
      </div>
    </section>
  );
}
