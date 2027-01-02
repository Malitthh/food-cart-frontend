'use client';

import { type ComponentProps, createContext, use } from 'react';
import { kebab } from '@/lib/kebab';

const FormContext = createContext<{ name: string; id: string } | null>(null);

/** The fixed id and test id of a part of a form. They start with the name of the form: "sign-in-email". */
export function useNames(name: string) {
  const form = use(FormContext);
  const testId = kebab(name);
  return { id: form ? `${form.id}-${name}` : name, testId: form ? `${form.name}-${testId}` : testId };
}

type Props = ComponentProps<'form'> & {
  name: string;
  /** What this form is about, when a page shows the same one several times. Only the ids need it. */
  of?: string;
};

/** A form with a name. Its fields, messages and button get their ids and test ids from it. */
export function NamedForm({ name, of, ...rest }: Props) {
  const id = of ? `${name}-${of}` : name;
  return (
    <FormContext value={{ name, id }}>
      <form {...rest} id={`${id}-form`} name={name} data-testid={`${name}-form`} data-id={of} />
    </FormContext>
  );
}
