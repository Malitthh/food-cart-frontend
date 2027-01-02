import Image from 'next/image';
import { getApi } from '@/api/server';
import { NextDelivery } from '@/features/delivery/next-delivery';
import { formatMoney } from '@/lib/money';
import { ButtonLink } from '@/ui/button';
import vegetables from '../../../public/photos/vegetables.webp';

/** The words stand on the dark wood of the photo. The shade in its own colour keeps them readable on every width. */
export async function Hero() {
  const prices = await (await getApi()).prices().catch(() => null);
  return (
    <section data-testid="hero" className="on-photo relative isolate bg-[#091926] text-white">
      <div className="hero-photo absolute inset-0 -z-10">
        <Image src={vegetables} alt="" fill preload sizes="100vw" className="object-cover object-[62%_62%]" />
      </div>
      <div aria-hidden="true" className="hero-shade absolute inset-0 -z-10" />
      <div className="wrap flex min-h-105 flex-col items-start justify-end py-6 md:min-h-110 md:justify-center">
        <h1 id="page-title" data-testid="page-title" className="text-display">
          Fresh food,
          <br />
          brought to
          <br />
          your door
        </h1>
        <p className="mt-4 max-w-sm text-[1.0625rem] leading-snug md:text-[1.1875rem]">
          Fruit, fish, meat, honey, or a whole menu, from a store near you. Choose a time, and somebody brings
          it.
        </p>
        <NextDelivery className="mt-2 font-semibold min-[100rem]:hidden" />
        <div className="hero-actions">
          <ButtonLink data-testid="start-shopping" href="/products" look="accent" iconAfter="arrow">
            Start shopping
          </ButtonLink>
          <ButtonLink data-testid="to-menus" href="/menus" look="photo" icon="pot">
            Plan a menu
          </ButtonLink>
        </div>
        {prices && (
          <p className="mt-4 text-[0.9375rem]">
            Delivery from {formatMoney(prices.startCents)}. You pay in cash at your door.
          </p>
        )}
      </div>
    </section>
  );
}
