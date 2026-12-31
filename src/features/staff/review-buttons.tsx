'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/api/browser';
import type { OwnProduct } from '@/api/schemas';
import { reasonForm } from '@/lib/forms';
import { Ask } from '@/ui/ask';
import { Button } from '@/ui/button';
import { TextArea } from '@/ui/field';
import { useToast } from '@/ui/toast';
import { useAction } from '@/ui/use-action';

export function ReviewButtons({ product }: { product: Pick<OwnProduct, 'id' | 'name' | 'status'> }) {
  const { id, name, status } = product;
  const { run, isBusy } = useAction();
  const [isRejecting, setRejecting] = useState(false);
  const router = useRouter();
  const toast = useToast();
  return (
    <>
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
      {status !== 'rejected' && (
        <Button look="line" small aria-label={`Reject ${name}`} onClick={() => setRejecting(true)}>
          Reject
        </Button>
      )}
      <Ask
        open={isRejecting}
        onClose={() => setRejecting(false)}
        title={`Reject ${name}`}
        schema={reasonForm}
        submit="Reject"
        isDanger
        send={async ({ reason }) => {
          await api.rejectProduct(id, reason);
          toast(`${name} is rejected`);
          router.refresh();
        }}
      >
        {(errors) => (
          <TextArea
            name="reason"
            label="What should the supplier change?"
            hint="They read this text."
            error={errors.reason}
          />
        )}
      </Ask>
    </>
  );
}
