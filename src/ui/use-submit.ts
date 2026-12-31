'use client';

import { type FormEvent, useEffect, useRef, useState } from 'react';
import type { z } from 'zod';
import { ApiError, messageOf } from '@/api/client';
import { type FieldErrors, fromServer, readForm } from '@/lib/forms';

/**
 * One form, one path: read it, check it, send it, and put every answer where the person can act on it.
 * Without "post", a form that is sent before this script has loaded would write its fields into the address.
 */
export function useSubmit<T extends z.ZodType>(schema: T, send: (values: z.output<T>) => Promise<unknown>) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [isBusy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    // Takes the person, and the screen reader, to the first thing to fix.
    if (Object.keys(errors).length > 0)
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errors]);

  useEffect(() => {
    // The button may be far below the message.
    if (problem) form.current?.querySelector('[role="alert"]')?.scrollIntoView({ block: 'center' });
  }, [problem]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isBusy) return;
    const checked = readForm(schema, new FormData(event.currentTarget));
    setProblem(null);
    setErrors(checked.errors ?? {});
    if (checked.errors) return;

    setBusy(true);
    try {
      await send(checked.values);
    } catch (error) {
      const fields = error instanceof ApiError ? fromServer(error.details.fields) : {};
      setErrors(fields);
      if (Object.keys(fields).length === 0) setProblem(messageOf(error));
    } finally {
      setBusy(false);
    }
  };

  return {
    errors,
    problem,
    isBusy,
    form: { ref: form, onSubmit, noValidate: true, method: 'post' as const },
  };
}
