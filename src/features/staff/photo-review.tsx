'use client';

import { api } from '@/api/browser';
import type { StaffPhoto } from '@/api/schemas';
import { reasonForm } from '@/lib/forms';
import { isOffer } from '@/lib/products';
import { AskButton } from '@/ui/ask-button';
import { Button } from '@/ui/button';
import { useAction } from '@/ui/use-action';
import { Reason } from './reason';

/** Yes, or no with a reason. A photo that is already on a page can be taken down again. */
export function PhotoReview({ photo: { id, status, farm, product } }: { photo: StaffPhoto }) {
  const { run, isBusy } = useAction();
  // The photo of an offer is changed with the offer.
  if (product && isOffer(product)) return null;
  const name = `photo of ${product?.name ?? farm.name}`;
  const isShown = status === 'approved';
  return (
    <>
      {status !== 'approved' && (
        <Button
          data-testid="accept-photo"
          busy={isBusy}
          aria-label={`Accept ${name}`}
          onClick={() =>
            run(
              () => api.approvePhoto(id),
              product
                ? `The photo of ${product.name} is accepted`
                : `The photo is on the page of ${farm.name}`,
            )
          }
        >
          Accept
        </Button>
      )}
      {status !== 'rejected' && (
        <AskButton
          testId="decline-photo"
          button={isShown ? 'Take down' : 'Decline'}
          label={isShown ? `Take down ${name}` : `Decline ${name}`}
          title={isShown ? 'Take this photo down?' : 'Decline this photo?'}
          schema={reasonForm}
          submit={isShown ? 'Take it down' : 'Decline'}
          isDanger
          send={({ reason }) => api.rejectPhoto(id, reason)}
          done={`${farm.name} reads why`}
        >
          {(errors) => <Reason label="What is wrong with it?" error={errors.reason} />}
        </AskButton>
      )}
    </>
  );
}
