'use client';

import type { ReactNode } from 'react';
import type { z } from 'zod';
import type { FieldErrors } from '@/lib/forms';
import { Button } from './button';
import { Dialog } from './dialog';
import { Notice } from './notice';
import { SubmitButton } from './submit-button';
import { useSubmit } from './use-submit';

type Props<T extends z.ZodType> = {
  open: boolean;
  onClose: () => void;
  title: string;
  schema: T;
  send: (values: z.output<T>) => Promise<unknown>;
  submit: string;
  isDanger?: boolean;
  children: (errors: FieldErrors) => ReactNode;
};

/** A dialog with a short form. It closes only when the back end has said yes. */
export function Ask<T extends z.ZodType>({ open, onClose, title, ...rest }: Props<T>) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <AskForm onClose={onClose} {...rest} />
    </Dialog>
  );
}

type FormProps<T extends z.ZodType> = Omit<Props<T>, 'open' | 'title'>;

function AskForm<T extends z.ZodType>({ onClose, schema, send, submit, isDanger, children }: FormProps<T>) {
  const { errors, problem, isBusy, form } = useSubmit(schema, async (values) => {
    await send(values);
    onClose();
  });
  return (
    <form {...form} className="grid gap-5 px-6 pb-6">
      {problem && <Notice>{problem}</Notice>}
      {children(errors)}
      <div className="flex flex-wrap justify-end gap-3">
        <Button look="text" onClick={onClose}>
          {isDanger ? 'No, go back' : 'Go back'}
        </Button>
        <SubmitButton look={isDanger ? 'danger' : 'filled'} busy={isBusy}>
          {submit}
        </SubmitButton>
      </div>
    </form>
  );
}
