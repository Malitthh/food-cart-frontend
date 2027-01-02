'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { api } from '@/api/browser';
import { ApiError } from '@/api/client';
import type { User } from '@/api/schemas';
import { type CheckedLine, stopsTheOrder } from '@/features/basket/check';
import { MissingFood } from '@/features/basket/missing-food';
import { useBasketState } from '@/features/basket/provider';
import { basket } from '@/features/basket/store';
import { Totals } from '@/features/basket/totals';
import { DeliveryTimes } from '@/features/delivery/delivery-times';
import { farText } from '@/lib/delivery';
import { checkoutForm } from '@/lib/forms';
import { LENGTHS, lengthHint } from '@/lib/limits';
import { formatMoney } from '@/lib/money';
import { wayId } from '@/lib/ways';
import { Button, ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { Field } from '@/ui/field';
import { NamedForm } from '@/ui/named-form';
import { Notice } from '@/ui/notice';
import { SubmitButton } from '@/ui/submit-button';
import { useSubmit } from '@/ui/use-submit';
import { AddressFields } from './address-fields';

/** The stock, the price, the ways or the free times are not what this page still shows. */
const OUT_OF_DATE = ['OUT_OF_STOCK', 'NOT_FOR_SALE', 'WAY_CHANGED', 'SLOT_FULL', 'PRICE_CHANGED'];
/** No answer, or one that nobody can read: the order may be there, and may not. */
const isUnclear = (error: unknown) =>
  !(error instanceof ApiError) || error.status >= 500 || error.details.code === 'UNREACHABLE';
const NO_ANSWER =
  'We got no answer, so we do not know if your order arrived. Please order again. We never count it twice.';
/** The account was closed, or its password changed, while this page was open. The basket stays. */
const SIGN_IN_AGAIN = '/sign-in?next=%2Fcheckout&why=again';

type Props = { customer: Pick<User, 'name' | 'phone' | 'address' | 'role'>; now: Date };

export function Checkout({ customer, now }: Props) {
  const state = useBasketState();
  const { checked, count, lines, meals, orderKey, isChecking, checkAgain, area, setDestination, chooseWay } =
    state;
  const [isSending, setSending] = useState(false);
  const [oldCents, setOldCents] = useState<number | null>(null);
  const [existing, setExisting] = useState<ApiError['details']['order']>();
  const isBought = useRef(false);
  useEffect(
    () => () => {
      setDestination(null);
      // Not earlier: this page shows the basket until the page of the order is there.
      if (isBought.current) basket.empty();
    },
    [setDestination],
  );
  const router = useRouter();
  const { errors, problem, form } = useSubmit(checkoutForm, async (choice) => {
    if (!checked?.way) return;
    const expectedCents = checked.way.totalCents;
    const items = lines.map(({ productId, quantity }) => ({ productId, quantity }));
    setSending(true);
    setExisting(undefined);
    basket.sending();
    try {
      const dishes = meals.map(({ recipeId, people, portion }) => ({ recipeId, people, portion }));
      const order = await api.placeOrder({ items, meals: dishes, expectedCents, ...choice }, orderKey);
      isBought.current = true;
      router.replace(`/orders/${order.id}?placed=yes`);
    } catch (error) {
      setSending(false);
      if (isUnclear(error)) throw new ApiError(NO_ANSWER, 0, { code: 'UNREACHABLE' });
      if (!(error instanceof ApiError)) throw error;
      const { code, order } = error.details;
      setExisting(order);
      if (order) basket.settled();
      // The back end looks for the key first, so this answer also says that there is no such order.
      else if (error.status === 409) basket.refused();
      if (error.status === 401) return window.location.replace(SIGN_IN_AGAIN);
      setOldCents(code === 'PRICE_CHANGED' ? expectedCents : null);
      if (OUT_OF_DATE.includes(code)) checkAgain();
      // The form keeps everything else. Only the time has to be chosen again.
      if (code === 'SLOT_FULL')
        throw new ApiError(error.message, error.status, { code, fields: { delivery: error.message } });
      throw error;
    }
  });

  if (count === 0) {
    return (
      <Empty
        icon="basket"
        title="Your basket is empty"
        action={
          <ButtonLink data-testid="to-products" href="/products">
            Find some food
          </ButtonLink>
        }
      >
        There is nothing to check out yet.
      </Empty>
    );
  }

  const quote = checked?.quote;
  const way = checked?.way;
  const newCents = way?.totalCents;
  const far = quote && farText(quote, 'This place');
  const isNewPrice = oldCents !== null && newCents !== undefined && newCents !== oldCents;
  const isStopped = checked?.lines.some((line) => stopsTheOrder(line.trouble)) ?? true;
  return (
    <NamedForm
      name="checkout"
      {...form}
      className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_22rem] xl:grid-cols-[1fr_25rem]"
    >
      <div className="grid content-start gap-10">
        {(problem ?? state.problem) && (
          <Notice>
            {problem ?? state.problem}
            {problem &&
              isNewPrice &&
              ` It was ${formatMoney(oldCents)}, and now it is ${formatMoney(newCents)}.`}
            {existing && (
              <>
                {' Nothing new was ordered. '}
                <Link data-testid="existing-order" href={`/orders/${existing.id}`} className="underline">
                  Look at order {existing.number}
                </Link>
                {' before you order this basket too.'}
              </>
            )}
            {!problem && (
              <Button
                data-testid="check-again"
                look="line"
                small
                busy={isChecking}
                onClick={checkAgain}
                className="mt-3 flex"
              >
                Try again
              </Button>
            )}
          </Notice>
        )}
        <AddressFields customer={customer} area={area} errors={errors} onPlace={setDestination} />
        {far && <Notice kind="info">{far}</Notice>}
        {quote && quote.missing.length > 0 ? (
          <MissingFood quote={quote} chosen={way} onChoose={chooseWay} error={errors.way} />
        ) : (
          way && <input type="hidden" name="way" value={wayId(way)} />
        )}
        {way && <DeliveryTimes key={wayId(way)} days={way.days} now={now} error={errors.delivery} />}
        {customer.role === 'restaurant' && (
          <Field
            name="reference"
            label="Your reference"
            optional
            hint={`It is on the order, so your office finds it again. ${lengthHint(LENGTHS.reference)}`}
            maxLength={LENGTHS.reference.max}
            error={errors.reference}
          />
        )}
      </div>
      <section
        data-testid="checkout-summary"
        aria-labelledby="sum"
        className="below-head grid content-start gap-5 self-start rounded-lg bg-surface-low p-5 sm:p-6"
      >
        <h2 id="sum" className="text-heading">
          Your order
        </h2>
        {checked && quote && (
          <>
            <OrderLines lines={checked.lines} />
            {way && (
              <div className="border-t border-line pt-4">
                <Totals amounts={{ ...way, ...sumsOf(quote) }} isOld={isChecking} />
              </div>
            )}
          </>
        )}
        {checked && isStopped && (
          <Notice>
            Something in your basket cannot be delivered.{' '}
            <Link data-testid="back-to-basket" href="/basket" className="underline">
              Look at the basket
            </Link>
          </Notice>
        )}
        <SubmitButton busy={isSending} busyText="Placing your order…" disabled={isStopped || isChecking}>
          {way ? `Order for ${formatMoney(way.totalCents)}` : 'Order'}
        </SubmitButton>
        <p role="status" className="sr-only">
          {isSending && 'Placing your order…'}
        </p>
        <p className="text-[0.9375rem] text-ink-soft">
          You pay in cash at the door. You can cancel until we start packing.
        </p>
      </section>
    </NamedForm>
  );
}

const sumsOf = ({ goodsCents, plusCents }: { goodsCents: number; plusCents: number }) => ({
  goodsCents,
  plusCents,
});

const SHOWN = 8;

/** A long basket folds up, so the sum and the button stay in view beside the form. */
function OrderLines({ lines }: { lines: CheckedLine[] }) {
  const cut = lines.length > SHOWN + 1 ? SHOWN : lines.length;
  const rows = lines.map(({ productId, product, quantity }) => (
    <li
      data-testid="checkout-line"
      data-id={productId}
      key={productId}
      className="flex justify-between gap-4 tabular-nums"
    >
      <span className="wrap-anywhere">
        {quantity} × {product?.name ?? 'No longer sold'}
      </span>
      {product && <span>{formatMoney(product.lineCents)}</span>}
    </li>
  ));
  return (
    <div>
      <ul data-testid="checkout-lines" className="grid gap-2">
        {rows.slice(0, cut)}
      </ul>
      {cut < lines.length && (
        <details data-testid="checkout-more" className="mt-2">
          <summary data-testid="checkout-more-toggle" className="font-semibold text-primary">
            and {lines.length - cut} more
          </summary>
          <ul data-testid="checkout-more-lines" className="mt-2 grid gap-2">
            {rows.slice(cut)}
          </ul>
        </details>
      )}
    </div>
  );
}
