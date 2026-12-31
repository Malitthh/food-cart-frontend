'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { api } from '@/api/browser';
import { ApiError } from '@/api/client';
import type { DeliveryDay, User } from '@/api/schemas';
import { stopsTheOrder } from '@/features/basket/check';
import { useBasketState } from '@/features/basket/provider';
import { basket, useBasket } from '@/features/basket/store';
import { Totals } from '@/features/basket/totals';
import { DeliveryTimes } from '@/features/delivery/delivery-times';
import { checkoutForm } from '@/lib/forms';
import { formatMoney } from '@/lib/money';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { Field } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { useSubmit } from '@/ui/use-submit';
import { OrderButton, type Sending } from './order-button';

/** Errors that mean "look at your basket again" and not "try again". */
const BASKET_CODES = ['OUT_OF_STOCK', 'NOT_FOR_SALE'];

type Props = { customer: Pick<User, 'name' | 'phone' | 'address'>; days: DeliveryDay[]; now: Date };

export function Checkout({ customer, now, ...props }: Props) {
  const { checked, count, isChecking, checkAgain } = useBasketState();
  const { lines, orderKey } = useBasket();
  const [days, setDays] = useState(props.days);
  const [sending, setSending] = useState<Sending>('no');
  const isBought = useRef(false);
  // Not earlier: this page shows the basket until the page of the order is there.
  useEffect(() => () => void (isBought.current && basket.empty()), []);
  const router = useRouter();
  const { errors, problem, form } = useSubmit(checkoutForm, async (choice) => {
    const items = lines.map(({ productId, quantity }) => ({ productId, quantity }));
    setSending('on-its-way');
    try {
      const order = await api.placeOrder({ items, ...choice }, orderKey);
      isBought.current = true;
      setSending('arrived');
      router.replace(`/orders/${order.id}?placed=yes`);
    } catch (error) {
      setSending('no');
      if (!(error instanceof ApiError)) throw error;
      const { code, fields } = error.details;
      if (BASKET_CODES.includes(code)) checkAgain();
      const isTimeGone = code === 'SLOT_FULL';
      if (isTimeGone || fields?.delivery) setDays(await api.deliveryDays().catch(() => days));
      // The form keeps everything else. Only the time has to be chosen again.
      if (isTimeGone)
        throw new ApiError(error.message, error.status, { code, fields: { delivery: error.message } });
      throw error;
    }
  });

  if (count === 0) {
    return (
      <Empty
        icon="basket"
        title="Your basket is empty"
        action={<ButtonLink href="/products">Find some food</ButtonLink>}
      >
        There is nothing to check out yet.
      </Empty>
    );
  }

  const isStopped = checked?.lines.some((line) => stopsTheOrder(line.trouble)) ?? true;
  const known = customer.address;
  return (
    <form {...form} className="grid gap-x-16 gap-y-10 lg:grid-cols-[1.3fr_1fr]">
      <div className="grid content-start gap-10">
        {problem && <Notice>{problem}</Notice>}
        <DeliveryTimes days={days} now={now} error={errors.delivery} />
        <section aria-labelledby="where" className="grid content-start gap-5">
          <h2 id="where" className="text-heading">
            Where do we deliver?
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              name="name"
              label="Name"
              autoComplete="name"
              defaultValue={known?.name ?? customer.name}
              error={errors.name}
            />
            <Field
              name="phone"
              label="Mobile"
              type="tel"
              autoComplete="tel"
              hint="For the driver, if nobody opens the door."
              defaultValue={known?.phone ?? customer.phone}
              error={errors.phone}
            />
          </div>
          <Field
            name="line1"
            label="Street and number"
            autoComplete="address-line1"
            defaultValue={known?.line1}
            error={errors.line1}
          />
          <Field
            name="line2"
            label="Unit or floor"
            optional
            autoComplete="address-line2"
            defaultValue={known?.line2}
            error={errors.line2}
          />
          <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
            <Field
              name="city"
              label="Suburb"
              autoComplete="address-level2"
              defaultValue={known?.city}
              error={errors.city}
            />
            <Field
              name="postalCode"
              label="Postcode"
              inputMode="numeric"
              autoComplete="postal-code"
              defaultValue={known?.postalCode}
              error={errors.postalCode}
            />
          </div>
        </section>
      </div>
      <section
        aria-labelledby="sum"
        className="grid content-start gap-5 self-start rounded-lg bg-surface-low p-5 sm:p-6 lg:sticky lg:top-40"
      >
        <h2 id="sum" className="text-heading">
          Your order
        </h2>
        {checked && (
          <>
            <ul className="grid gap-2">
              {checked.lines.map(({ productId, product, quantity }) => (
                <li key={productId} className="flex justify-between gap-4 tabular-nums">
                  <span>
                    {quantity} × {product?.name ?? 'No longer sold'}
                  </span>
                  {product && <span>{formatMoney(product.lineCents)}</span>}
                </li>
              ))}
            </ul>
            <div className="border-t border-line pt-4">
              <Totals amounts={checked.quote} isOld={isChecking} />
            </div>
          </>
        )}
        {checked && isStopped && (
          <Notice>
            Something in your basket cannot be delivered any more.{' '}
            <Link href="/basket" className="underline">
              Look at the basket
            </Link>
          </Notice>
        )}
        <OrderButton sending={sending} disabled={isStopped || isChecking}>
          {checked ? `Order for ${formatMoney(checked.quote.totalCents)}` : 'Order'}
        </OrderButton>
        <p className="text-[0.9375rem] text-ink-soft">
          You pay in cash at the door. You can cancel until we start packing.
        </p>
      </section>
    </form>
  );
}
