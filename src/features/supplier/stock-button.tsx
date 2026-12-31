'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/api/browser';
import type { OwnProduct } from '@/api/schemas';
import { stockForm } from '@/lib/forms';
import { Ask } from '@/ui/ask';
import { Button } from '@/ui/button';
import { Field } from '@/ui/field';
import { useToast } from '@/ui/toast';

type Props = { product: Pick<OwnProduct, 'id' | 'name' | 'stock'>; isStaff?: boolean };

/** Stock moves by a difference and never to a number: an order may come in while this dialog is open. */
export function StockButton({ product, isStaff }: Props) {
  const [isOpen, setOpen] = useState(false);
  const router = useRouter();
  const toast = useToast();
  const { id, name, stock } = product;
  return (
    <>
      <Button look="line" small onClick={() => setOpen(true)} aria-label={`Change stock of ${name}`}>
        Stock
      </Button>
      <Ask
        open={isOpen}
        onClose={() => setOpen(false)}
        title={`Stock of ${name}`}
        schema={stockForm}
        submit="Change stock"
        send={async (change) => {
          await (isStaff ? api.changeStock(id, change) : api.changeOwnStock(id, change));
          toast(`Stock of ${name} is changed`);
          router.refresh();
        }}
      >
        {(errors) => (
          <>
            <p>
              There are <strong>{stock}</strong> now.
            </p>
            <Field
              name="change"
              label="How many more or fewer?"
              inputMode="text"
              hint="20 adds twenty, -3 takes three away."
              error={errors.change}
            />
            <Field
              name="reason"
              label="Why?"
              hint="For example: new delivery, or damaged."
              error={errors.reason}
            />
          </>
        )}
      </Ask>
    </>
  );
}
