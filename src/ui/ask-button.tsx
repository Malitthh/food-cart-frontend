'use client';

import { useRouter } from 'next/navigation';
import { type ReactNode, useState } from 'react';
import type { z } from 'zod';
import type { FieldErrors } from '@/lib/forms';
import { Ask } from './ask';
import { Button } from './button';
import type { IconName } from './icon';
import { useToast } from './toast';

type Props<T extends z.ZodType> = {
  button: string;
  /** A longer name for screen readers, when several rows have the same button. */
  label?: string;
  look?: 'filled' | 'line' | 'text';
  small?: boolean;
  icon?: IconName;
  title: string;
  schema: T;
  submit: string;
  isDanger?: boolean;
  send: (values: z.output<T>) => Promise<unknown>;
  done: string | ((values: z.output<T>) => string);
  children: (errors: FieldErrors) => ReactNode;
};

/** A button that asks a few things first. Afterwards it says how it went and draws the page again. */
export function AskButton<T extends z.ZodType>(props: Props<T>) {
  const { button, label, look = 'line', small, icon, send, done, ...ask } = props;
  const [isOpen, setOpen] = useState(false);
  const router = useRouter();
  const toast = useToast();
  return (
    <>
      <Button look={look} small={small} icon={icon} aria-label={label} onClick={() => setOpen(true)}>
        {button}
      </Button>
      <Ask
        {...ask}
        open={isOpen}
        onClose={() => setOpen(false)}
        send={async (values) => {
          await send(values);
          toast(typeof done === 'string' ? done : done(values));
          router.refresh();
        }}
      />
    </>
  );
}
