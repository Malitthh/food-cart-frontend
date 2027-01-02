'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/api/browser';
import { ApiError, messageOf } from '@/api/client';
import type { OwnProduct } from '@/api/schemas';
import { otherPriceForm, reasonForm } from '@/lib/forms';
import { LENGTHS, lengthHint, moneyHint, NUMBERS } from '@/lib/limits';
import { formatMoney } from '@/lib/money';
import { AskButton } from '@/ui/ask-button';
import { Button } from '@/ui/button';
import { Field, TextArea } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { Photo } from '@/ui/photo';
import { useToast } from '@/ui/toast';
import { changesOf } from './offers';

const BY_OUR_SHARE = 'Customers pay a little more, because our share comes on top.';

/** Freshbee asks for one product. The farmer says yes, yes for another price, or no and why. */
export function OfferCard({ offer }: { offer: OwnProduct }) {
  const { id, name, unit, farmCents, priceCents, bulk } = offer;
  const version = offer.offer?.version ?? 1;
  // What stood here when an answer came too late. It stays until the farmer answers the new version.
  const [before, setBefore] = useState<OwnProduct | null>(null);
  const [isBusy, setBusy] = useState(false);
  const router = useRouter();
  const toast = useToast();

  /** An answer belongs to what the farmer read. When that is old, nothing is answered and the new one is shown. */
  const answer = async (send: () => Promise<unknown>) => {
    try {
      await send();
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setBefore(offer);
        router.refresh();
      }
      throw error;
    }
  };
  const accept = async () => {
    setBusy(true);
    try {
      await answer(() => api.acceptOffer(id, { version }));
      toast(`${name} is in the shop. Tell us when you bring it.`);
      router.refresh();
    } catch (error) {
      toast(messageOf(error), true);
    } finally {
      setBusy(false);
    }
  };
  const changes = before ? changesOf(before, offer) : [];
  return (
    <article data-testid="offer-card" data-id={offer.id} className="offer-card">
      <Photo
        image={offer.image}
        photoId={offer.photoId}
        category={offer.category}
        sizes="128px"
        className="w-full rounded-md"
      />
      <div className="min-w-0">
        <h3 className="text-lg">
          {name}, {unit}
        </h3>
        <p className="tabular-nums">
          <strong>You get {formatMoney(farmCents)}.</strong>{' '}
          <span className="text-ink-soft">In the shop it costs {formatMoney(priceCents)}.</span>
        </p>
        {bulk && (
          <p className="text-ink-soft tabular-nums">
            From {bulk.from}, for restaurants: you get {formatMoney(bulk.farmCents)} each.
          </p>
        )}
        <p className="mt-1.5 max-w-prose text-ink-soft">{offer.description}</p>
        {changes.length > 0 && (
          <Notice className="mt-3">
            Freshbee changed this offer. Please read it again.
            {changes.map((change) => (
              <span key={change.name} className="mt-1 block">
                {change.name}: {change.value}, before: {change.before}
              </span>
            ))}
          </Notice>
        )}
        {/* A new version closes an open question, because it was about the old one. */}
        <div key={version} className="offer-answers">
          <Button
            data-testid="accept-offer"
            small
            busy={isBusy}
            aria-label={`Accept ${name}`}
            onClick={accept}
          >
            Accept
          </Button>
          <AskButton
            testId="counter-offer"
            small
            button="Accept with another price"
            label={`Accept with another price, ${name}`}
            title={`Another price for ${name}`}
            schema={otherPriceForm(bulk?.farmCents)}
            submit="Send my price"
            send={({ farmCents: wanted }) =>
              answer(() => api.acceptOffer(id, { version, farmCents: wanted }))
            }
            done="Sent. Freshbee looks at your price."
          >
            {(errors) => (
              <>
                <p>
                  Freshbee offers {formatMoney(farmCents)} for {unit}. {BY_OUR_SHARE}
                </p>
                <Field
                  name="farmCents"
                  label="What you want for one, in dollars"
                  inputMode="decimal"
                  hint={`${moneyHint(NUMBERS.farmCents)} The product waits until Freshbee says yes.`}
                  error={errors.farmCents}
                />
              </>
            )}
          </AskButton>
          <AskButton
            testId="decline-offer"
            small
            look="text"
            button="Decline"
            label={`Decline ${name}`}
            title={`Decline ${name}?`}
            schema={reasonForm}
            submit="Decline"
            isDanger
            send={({ reason }) => answer(() => api.declineOffer(id, { version, reason }))}
            done="Freshbee reads why"
          >
            {(errors) => (
              <TextArea
                name="reason"
                label="Why not?"
                hint={`Freshbee reads this text and may ask again. ${lengthHint(LENGTHS.reason)}`}
                error={errors.reason}
              />
            )}
          </AskButton>
        </div>
      </div>
    </article>
  );
}
