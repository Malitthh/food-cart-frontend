'use client';

import { api } from '@/api/browser';
import type { OwnProduct } from '@/api/schemas';
import { reasonForm } from '@/lib/forms';
import { LENGTHS, lengthHint } from '@/lib/limits';
import { AskButton } from '@/ui/ask-button';
import { Button } from '@/ui/button';
import { TextArea } from '@/ui/field';
import { useAction } from '@/ui/use-action';

const Reason = ({ label, error }: { label: string; error?: string }) => (
  <TextArea
    name="reason"
    label={label}
    hint={`The farmer reads this text. ${lengthHint(LENGTHS.reason)}`}
    error={error}
  />
);

export function ReviewButtons({ product }: { product: Pick<OwnProduct, 'id' | 'name' | 'status'> }) {
  const { id, name, status } = product;
  const { run, isBusy } = useAction();
  return (
    <>
      {status === 'draft' && (
        <AskButton
          small
          look="text"
          button="Reject"
          label={`Reject ${name}`}
          title={`Reject ${name}`}
          schema={reasonForm}
          submit="Reject"
          isDanger
          send={({ reason }) => api.rejectProduct(id, reason)}
          done={`${name} is not accepted. The farmer reads why.`}
        >
          {(errors) => <Reason label="What should the farmer change?" error={errors.reason} />}
        </AskButton>
      )}
      {status === 'approved' && (
        <AskButton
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
          small
          busy={isBusy}
          aria-label={`Approve ${name}`}
          onClick={() => run(() => api.approveProduct(id), `${name} is in the shop`)}
        >
          Approve
        </Button>
      )}
    </>
  );
}
