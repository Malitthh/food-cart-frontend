import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Prices } from '@/api/schemas';
import { getApi } from '@/api/server';
import { PlacesMap } from '@/features/map/places-map';
import { BRAND } from '@/lib/brand';
import { centsInWords, formatMoney } from '@/lib/money';
import { ButtonLink } from '@/ui/button';

export const metadata: Metadata = { title: `How ${BRAND} works` };

const REPO = 'https://github.com/Malitthh/food-cart-frontend';

function Part({
  id,
  title,
  children,
  action,
}: {
  id: string;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section
      data-testid={`${id}-section`}
      aria-labelledby={id}
      className="grid content-start gap-3 border-t-3 border-primary pt-5"
    >
      <h2 id={id} className="text-title">
        {title}
      </h2>
      <div className="grid gap-3 leading-relaxed">{children}</div>
      {action && <div className="mt-2">{action}</div>}
    </section>
  );
}

const homesText = ({ startCents, nearKm, freeFromCents }: Prices) =>
  [
    `Your food comes from a store near you, at most ${nearKm} km away.`,
    `Delivery costs ${formatMoney(startCents)}, and from ${formatMoney(freeFromCents)} of food it is free.`,
  ].join(' ');

const farText = ({ farFromCents, nearKm, kmCents }: Prices) =>
  [
    `Is your kitchen more than ${nearKm} km from a store? It still comes for orders from`,
    `${formatMoney(farFromCents)}, and each km after the first ${nearKm} costs ${formatMoney(kmCents)}.`,
  ].join(' ');

/** Every number comes from the back end, so this page cannot promise something else than the bill says. */
export default async function HowItWorksPage() {
  const api = await getApi();
  const [prices, warehouses] = await Promise.all([api.prices(), api.warehouses()]);
  const { plus, transfer } = prices;
  const names = new Intl.ListFormat('en-AU').format(warehouses.map(({ name }) => name));
  return (
    <div className="wrap pt-10">
      <h1 id="page-title" data-testid="page-title" className="text-title sm:text-[3rem] sm:leading-tight">
        How {BRAND} works
      </h1>
      <p className="mt-3 max-w-prose text-lg">
        {BRAND} brings farms, stores, drivers and buyers together. You order, the store nearest to you packs
        it, and somebody near that store brings it to your door.
      </p>
      <div className="mt-10 grid gap-x-12 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
        <Part
          id="homes"
          title="For homes"
          action={
            <ButtonLink data-testid="to-products" href="/products">
              Find some food
            </ButtonLink>
          }
        >
          <p>{homesText(prices)}</p>
          <p>
            Is something not in your store today? We tell you before you order. Take something like it, leave
            it out, or wait until it comes with the next supply trip, for {formatMoney(transfer.startCents)}{' '}
            and {centsInWords(transfer.kmCents)} a km.
          </p>
          <p>
            With {BRAND} Plus delivery is free from {formatMoney(plus.freeFromCents)}. It costs{' '}
            {formatMoney(plus.cents)} for {plus.days} days.
          </p>
          <p>You pay in cash at the door, and you can cancel until the store starts packing.</p>
        </Part>
        <Part
          id="restaurants"
          title="For restaurants"
          action={
            <ButtonLink data-testid="join-as-restaurant" href="/sign-up?as=restaurant">
              Open a restaurant account
            </ButtonLink>
          }
        >
          <p>
            Many farmers give a lower price from a certain number. You see it on the product, and the basket
            uses it by itself.
          </p>
          <p>{farText(prices)}</p>
          <p>Put your own reference on an order, and your office finds it again.</p>
        </Part>
        <Part
          id="farmers"
          title="For farmers"
          action={
            <ButtonLink data-testid="join-as-farmer" href="/sign-up?as=farmer">
              Sell your food here
            </ButtonLink>
          }
        >
          <p>
            You name your price and you get all of it. What the store and we get comes on top, and you see it
            before you offer anything.
          </p>
          <p>There is no fee to join and none for each month. Stores near you keep, pack and sell it.</p>
          <p>Bring what you have to the nearest store. We tell you when it runs low.</p>
        </Part>
        <Part
          id="stores"
          title="For stores"
          action={
            <ButtonLink data-testid="join-as-store" href="/sign-up?as=store">
              Join with your store
            </ButtonLink>
          }
        >
          <p>
            You have a shop or a storage room? Farms bring their food to you, and homes around you order it.
          </p>
          <p>A new order rings on your screen. You accept it, pack it, and a driver picks it up.</p>
          <p>You get a part of every order you pack. When a shelf runs low, ask the farm for more.</p>
        </Part>
        <Part
          id="drivers"
          title="For drivers"
          action={
            <ButtonLink data-testid="join-as-driver" href="/sign-up?as=driver">
              Deliver near you
            </ButtonLink>
          }
        >
          <p>You choose which jobs you take. We show you only those near you, the shortest way first.</p>
          <p>The whole delivery fee is yours, also when the customer has free delivery.</p>
          <p>No car? Bring food to your neighbours on foot or by bicycle.</p>
        </Part>
        <Part id="checks" title="Who we let in">
          <p>
            We own no store and no van. We read the documents of every restaurant, farm, store and driver
            before they start, and again when something runs out.
          </p>
          <p>After each delivery you can review the store and the driver. We read the bad ones first.</p>
        </Part>
      </div>
      <section data-testid="where-section" aria-labelledby="where" className="mt-14">
        <h2 id="where" className="text-title">
          Where the stores are
        </h2>
        <p className="mt-2 mb-4">These stores sell with us: {names}.</p>
        <PlacesMap
          className="h-96"
          label="The stores"
          places={warehouses.map(({ id, name, lat, lng }) => ({ id, name, lat, lng, kind: 'warehouse' }))}
        />
      </section>
      <section data-testid="practice-section" aria-labelledby="practice" className="mt-14 max-w-prose">
        <h2 id="practice" className="text-heading">
          This is a practice project
        </h2>
        <p className="mt-2 text-ink-soft">
          {BRAND} is made to learn from. No food is sold, and the people, farms and orders are made up. The
          code is open:{' '}
          <a data-testid="to-github" href={REPO} className="font-semibold text-primary underline">
            read it on GitHub
          </a>
          . The photographs have free licences.{' '}
          <Link
            data-testid="to-photo-credits"
            href="/photo-credits"
            className="font-semibold text-primary underline"
          >
            Who took them
          </Link>
          . Names of places come from GeoNames, and the food values from USDA FoodData Central.
        </p>
      </section>
    </div>
  );
}
