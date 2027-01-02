'use client';

import Link from 'next/link';
import { useTransition } from 'react';
import type { Place } from '@/api/schemas';
import { formatMoney } from '@/lib/money';
import { Dialog } from '@/ui/dialog';
import { Notice } from '@/ui/notice';
import { savePlace } from './actions';
import type { Area } from './place';
import { PlaceField } from './place-field';

/** What the area means for the visitor, in one sentence. */
function Meaning({ area: { to, km, warehouse, delivers, farFromCents } }: { area: Area }) {
  if (!delivers && farFromCents !== null) {
    return (
      <p>
        {to.city} is {km} km from {warehouse.name}. That far we bring only large orders: food for{' '}
        {formatMoney(farFromCents)} or more.
      </p>
    );
  }
  if (!delivers) {
    return (
      <Notice kind="info">
        We do not come to {to.city} yet. The next store is {warehouse.name}, and that is {km} km away.
      </Notice>
    );
  }
  return (
    <p>
      {to.city} is {km} km from {warehouse.name}. You see what is on the shelves there.
    </p>
  );
}

type Props = { area: Area | null; open: boolean; onClose: () => void };

/** Asks for the suburb. Which store serves it is our business, so nobody has to choose one. */
export function AreaDialog({ area, open, onClose }: Props) {
  const [isSaving, startSaving] = useTransition();
  const choose = ({ name: city, postalCode }: Place) =>
    startSaving(async () => {
      await savePlace({ city, postalCode });
      onClose();
    });

  return (
    <Dialog testId="area" open={open} onClose={onClose} title="Where do we deliver?">
      <div className="grid min-h-88 content-start gap-5 px-6 pb-6" aria-busy={isSaving || undefined}>
        {area && <Meaning area={area} />}
        {area?.isSaved ? (
          <p>
            This is your saved address.{' '}
            <Link
              data-testid="change-address"
              href="/account#address-form"
              onClick={onClose}
              className="font-semibold text-primary underline"
            >
              Change the address
            </Link>
            . For a single order you can type another one at the checkout.
          </p>
        ) : (
          <PlaceField
            name="city"
            label="Suburb or postcode"
            hint="For example New Farm, or 4005."
            onChoose={choose}
          />
        )}
        <p role="status" className="text-ink-soft">
          {isSaving && 'Looking for your store'}
        </p>
      </div>
    </Dialog>
  );
}
