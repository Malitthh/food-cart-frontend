'use client';

import { api } from '@/api/browser';
import type { OwnProduct } from '@/api/schemas';
import { reasonForm } from '@/lib/forms';
import { AskButton } from '@/ui/ask-button';
import { Button } from '@/ui/button';
import { TextArea } from '@/ui/field';
import { useAction } from '@/ui/use-action';

export function ReviewButtons({ product }: { product: Pick<OwnProduct, 'id' | 'name' | 'status'> }) {
  const { id, name, status } = product;
  const { run, isBusy } = useAction();
  return (
    <>
      {status !== 'rejected' && (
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
          {(errors) => (
            <TextArea
              name="reason"
              label="What should the farmer change?"
              hint="They read this text."
              error={errors.reason}
            />
          )}
        </AskButton>
      )}
      {status !== 'approved' && (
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
