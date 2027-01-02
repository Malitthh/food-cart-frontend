'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/api/browser';
import { Confirm } from '@/ui/confirm';
import { useAction } from '@/ui/use-action';

export function DeleteProduct({ id, name }: { id: string; name: string }) {
  const { run, isBusy } = useAction();
  const router = useRouter();
  const remove = async () => {
    if (await run(() => api.deleteProduct(id), `${name} is deleted`)) router.replace('/farm/products');
  };
  return (
    <Confirm
      testId="delete-product"
      button="Delete"
      title={`Delete ${name}?`}
      yes="Yes, delete it"
      isBusy={isBusy}
      onYes={remove}
      className="ml-auto"
    >
      Old orders keep its name and price. You cannot undo this.
    </Confirm>
  );
}
