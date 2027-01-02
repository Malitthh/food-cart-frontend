'use client';

import { api } from '@/api/browser';
import type { OwnProduct } from '@/api/schemas';
import { reasonForm } from '@/lib/forms';
import { isOffer, photoToApprove } from '@/lib/products';
import { AskButton } from '@/ui/ask-button';
import { Button, ButtonLink } from '@/ui/button';
import { useAction } from '@/ui/use-action';
import { approve } from './approve';
import { Reason } from './reason';

type Reviewed = Pick<OwnProduct, 'id' | 'name' | 'status' | 'newPhoto'>;

/** A product of a farm waits for us. Our own offer waits for the farm, so there we can only change it. */
export function ReviewButtons({ product }: { product: Reviewed }) {
  const { id, name, status } = product;
  const { run, isBusy } = useAction();
  const photo = photoToApprove(product);
  if (isOffer(product))
    return (
      <ButtonLink
        data-testid="change-offer"
        href={`/admin/products/${id}`}
        look="line"
        small
        aria-label={`Change the offer of ${name}`}
      >
        Change
      </ButtonLink>
    );
  return (
    <>
      {status === 'draft' && (
        <AskButton
          testId="decline-product"
          small
          look="text"
          button="Decline"
          label={`Decline ${name}`}
          title={`Decline ${name}?`}
          schema={reasonForm}
          submit="Decline"
          isDanger
          send={({ reason }) => api.rejectProduct(id, reason)}
          done={`${name} is declined. The farmer reads why.`}
        >
          {(errors) => <Reason label="What should the farmer change?" error={errors.reason} />}
        </AskButton>
      )}
      {status === 'approved' && (
        <AskButton
          testId="take-out-product"
          small
          look="text"
          button="Take out"
          label={`Take out ${name}`}
          title={`Take ${name} out of the shop?`}
          schema={reasonForm}
          submit="Take it out of the shop"
          isDanger
          send={({ reason }) => api.rejectProduct(id, reason)}
          done={`${name} is out of the shop. The farmer reads why.`}
        >
          {(errors) => (
            <>
              <p>
                Nobody can order it any more. Orders that are already placed still go out, and the stock stays
                on the shelves. You can put it back at any time.
              </p>
              <Reason label="Why does it leave the shop?" error={errors.reason} />
            </>
          )}
        </AskButton>
      )}
      {(status === 'draft' || status === 'rejected') && (
        <Button
          data-testid="approve-product"
          small
          busy={isBusy}
          aria-label={photo ? `Approve ${name} and its photo` : `Approve ${name}`}
          onClick={() => run(() => approve(product), `${name} is in the shop`)}
        >
          {photo ? 'Approve product and photo' : 'Approve'}
        </Button>
      )}
    </>
  );
}
