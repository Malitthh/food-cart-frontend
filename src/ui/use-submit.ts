'use client';

import { type FormEvent, useEffect, useRef, useState } from 'react';
import type { z } from 'zod';
import { ApiError, messageOf } from '@/api/client';
import { type FieldErrors, fromServer, readForm } from '@/lib/forms';
import { useLeave } from './use-leave';

/** A message for something that is no field of this form would be lost, so it goes to the top. */
function sort(form: HTMLFormElement, messages: FieldErrors) {
  const isField = ([name]: [string, string]) => form.elements.namedItem(name) !== null;
  const lost = Object.entries(messages).find((entry) => !isField(entry));
  return { fields: Object.fromEntries(Object.entries(messages).filter(isField)), lost: lost?.[1] ?? null };
}

type Shown = { errors: FieldErrors; isAnswer: boolean };

/**
 * One form, one path: read it, check it, send it, and put every answer where the person can act on it.
 * A field that was changed is checked as soon as somebody leaves it, by the same rules.
 * Without "post", a form that is sent before this script has loaded would write its fields into the address.
 */
export function useSubmit<T extends z.ZodType>(schema: T, send: (values: z.output<T>) => Promise<unknown>) {
  const [{ errors, isAnswer }, setErrors] = useState<Shown>({ errors: {}, isAnswer: false });
  const [left, setLeft] = useState<{ name: string; schema: T } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [isBusy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const { forget, ...leaving } = useLeave((name) => setLeft({ name, schema }));

  useEffect(() => {
    // Takes the person, and the screen reader, to the first thing to fix. Whoever goes on is not called back.
    if (isAnswer && Object.keys(errors).length > 0)
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errors, isAnswer]);

  useEffect(() => {
    if (!left || !form.current) return;
    const message = readForm(left.schema, new FormData(form.current)).errors?.[left.name];
    setErrors(({ errors: { [left.name]: _old, ...others } }) => ({
      errors: message ? { ...others, [left.name]: message } : others,
      isAnswer: false,
    }));
  }, [left]);

  useEffect(() => {
    // The button may be far below the message.
    if (problem) form.current?.querySelector('[role="alert"]')?.scrollIntoView({ block: 'center' });
  }, [problem]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isBusy) return;
    const element = event.currentTarget;
    const checked = readForm(schema, new FormData(element));
    const show = (messages: FieldErrors) => {
      const { fields, lost } = sort(element, messages);
      forget();
      setErrors({ errors: fields, isAnswer: true });
      setProblem(lost);
    };
    show(checked.errors ?? {});
    if (checked.errors) return;

    setBusy(true);
    try {
      await send(checked.values);
    } catch (error) {
      const fields = error instanceof ApiError ? fromServer(error.details.fields, checked.values) : {};
      if (Object.keys(fields).length > 0) show(fields);
      else setProblem(messageOf(error));
    } finally {
      setBusy(false);
    }
  };

  return {
    errors,
    problem,
    isBusy,
    form: { ...leaving, ref: form, onSubmit, noValidate: true, method: 'post' as const },
  };
}
