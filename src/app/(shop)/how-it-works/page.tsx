import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import type { Prices } from '@/api/schemas';
import { getApi } from '@/api/server';
import { PlacesMap } from '@/features/map/places-map';
import { BRAND } from '@/lib/brand';
import { centsInWords, formatMoney, withShare } from '@/lib/money';
import { ButtonLink } from '@/ui/button';

export const metadata: Metadata = { title: `How ${BRAND} works` };

const REPO = 'https://github.com/Malitthh/food-cart-frontend';
/** A price that a farmer could name, to show what our share does to it. */
const EXAMPLE_CENTS = 400;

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
    <section aria-labelledby={id} className="grid content-start gap-3 border-t-3 border-primary pt-5">
      <h2 id={id} className="text-title">
        {title}
      </h2>
      <div className="grid gap-3 leading-relaxed">{children}</div>
      {action && <div className="mt-2">{action}</div>}
    </section>
  );
}

function deliveryText({ startCents, startKm, kmCents, freeFromCents, freeKm }: Prices) {
  return `Delivery costs ${formatMoney(startCents)} for the first ${startKm} km from the warehouse and ${centsInWords(kmCents)} for each km after that. From ${formatMoney(freeFromCents)} of food it is free, up to ${freeKm} km away.`;
}

/** Every number comes from the back end, so this page cannot promise something else than the bill says. */
export default async function HowItWorksPage() {
  const api = await getApi();
  const [prices, warehouses] = await Promise.all([api.prices(), api.warehouses()]);
  const { sharePercent, bulkSharePercent, plus, bonus, transfer } = prices;
  const names = new Intl.ListFormat('en-AU').format(warehouses.map(({ name }) => name));
  return (
    <div className="wrap max-w-6xl pt-10">
      <h1 className="text-title sm:text-[3rem] sm:leading-tight">How {BRAND} works</h1>
      <p className="mt-3 max-w-prose text-lg">
        Farmers bring their food to our warehouses. You order, and we bring it to your door from the warehouse
        nearest to you.
      </p>
      <div className="mt-10 grid gap-x-12 gap-y-12 md:grid-cols-3">
        <Part id="homes" title="For homes" action={<ButtonLink href="/products">Find some food</ButtonLink>}>
          <p>{deliveryText(prices)}</p>
          <p>
            Is something not in your warehouse today? We tell you before you order. You choose: another
            warehouse, or we bring it over first for {formatMoney(transfer.startCents)} and{' '}
            {centsInWords(transfer.kmCents)} a km.
          </p>
          <p>
            With {BRAND} Plus delivery is free from {formatMoney(plus.freeFromCents)}. It costs{' '}
            {formatMoney(plus.cents)} for {plus.days} days.
          </p>
          <p>You pay in cash at the door, and you can cancel until we start packing.</p>
        </Part>
        <Part
          id="restaurants"
          title="For restaurants"
          action={<ButtonLink href="/sign-up?as=restaurant">Open a restaurant account</ButtonLink>}
        >
          <p>
            Many farmers give a lower price from a certain number. You see it on the product, and the basket
            uses it by itself.
          </p>
          <p>
            On those we take {bulkSharePercent}% and not {sharePercent}%, so the saving comes from both sides.
          </p>
          <p>Put your own reference on an order, and your office finds it again.</p>
        </Part>
        <Part
          id="farmers"
          title="For farmers"
          action={<ButtonLink href="/sign-up?as=farmer">Sell your food here</ButtonLink>}
        >
          <p>
            You name your price and you get all of it. We add {sharePercent}% on top: if you want{' '}
            {formatMoney(EXAMPLE_CENTS)}, customers pay {formatMoney(withShare(EXAMPLE_CENTS, sharePercent))}.
          </p>
          <p>There is no fee to join and none for each month. We store, pack and deliver.</p>
          <p>
            When a payout is over {formatMoney(bonus.aboveCents)}, we add {bonus.percent}% to what is above
            it.
          </p>
        </Part>
      </div>
      <section aria-labelledby="where" className="mt-14">
        <h2 id="where" className="text-title">
          Where we are
        </h2>
        <p className="mt-2 mb-4">Our warehouses are in {names}.</p>
        <PlacesMap
          className="h-96"
          label="Our warehouses"
          places={warehouses.map(({ id, name, lat, lng }) => ({ id, name, lat, lng, kind: 'warehouse' }))}
        />
      </section>
      <section aria-labelledby="practice" className="mt-14 max-w-prose">
        <h2 id="practice" className="text-heading">
          This is a practice project
        </h2>
        <p className="mt-2 text-ink-soft">
          {BRAND} is made to learn from. No food is sold, and the people, farms and orders are made up. The
          code is open:{' '}
          <a href={REPO} className="font-semibold text-primary underline">
            read it on GitHub
          </a>
          . The photographs have free licences.{' '}
          <a
            href={`${REPO}/blob/main/public/pictures/CREDITS.md`}
            className="font-semibold text-primary underline"
          >
            Who took them
          </a>
          . Names of places come from GeoNames, and the food values from USDA FoodData Central.
        </p>
      </section>
    </div>
  );
}
