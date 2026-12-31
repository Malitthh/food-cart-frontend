'use client';

import { type ComponentProps, type ReactNode, useId, useState } from 'react';
import { cx } from '@/lib/cx';
import { Icon } from './icon';

export type Texts = { name: string; label: string; hint?: string; error?: string; optional?: boolean };
/** The id is made up, because one page may show the same form twice. */
type Base = Texts & { id: string };

/** What is wrong, in words and with a sign. */
export function ErrorText({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="flex items-start gap-1.5 text-[0.9375rem] font-medium text-error">
      <span className="mt-0.5 shrink-0">
        <Icon name="warning" size={18} />
      </span>
      {children}
    </p>
  );
}

/** The label, hint and error of a control, tied together so a screen reader hears all three. */
export function Frame({ id, label, hint, error, optional, children }: Base & { children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={id} className="font-semibold">
        {label}
        {optional && <span className="font-normal text-ink-soft"> (optional)</span>}
      </label>
      {children}
      <div className="grid content-start gap-1.5 empty:hidden">
        {hint && (
          <p id={`${id}-hint`} className="text-[0.9375rem] text-ink-soft">
            {hint}
          </p>
        )}
        <ErrorText id={`${id}-error`}>{error}</ErrorText>
      </div>
    </div>
  );
}

export const describe = ({ id, name, hint, error }: Base) => ({
  id,
  name,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': cx(hint && `${id}-hint`, error && `${id}-error`) || undefined,
});

type Props<T extends 'input' | 'select' | 'textarea'> = Texts & Omit<ComponentProps<T>, 'name' | 'id'>;

export function Field({ name, label, hint, error, optional, className, ...rest }: Props<'input'>) {
  const base = { id: useId(), name, label, hint, error, optional };
  return (
    <Frame {...base}>
      <input {...rest} {...describe(base)} className={cx('control', className)} />
    </Frame>
  );
}

/** Seeing what you type beats typing it twice. It starts hidden, because somebody may look over your shoulder. */
export function PasswordField({ name, label, hint, error, className, ...rest }: Props<'input'>) {
  const [isShown, setShown] = useState(false);
  const base = { id: useId(), name, label, hint, error };
  return (
    <Frame {...base}>
      <span className="relative grid">
        <input
          {...rest}
          {...describe(base)}
          type={isShown ? 'text' : 'password'}
          autoCapitalize="none"
          spellCheck={false}
          className={cx('control pr-20', className)}
        />
        <button
          type="button"
          aria-pressed={isShown}
          aria-label={`Show ${label.toLowerCase()}`}
          onClick={() => setShown(!isShown)}
          className="state absolute inset-y-1 right-1 rounded-md px-3 text-[0.9375rem] font-semibold text-primary"
        >
          {isShown ? 'Hide' : 'Show'}
        </button>
      </span>
    </Frame>
  );
}

export function TextArea({ name, label, hint, error, optional, className, ...rest }: Props<'textarea'>) {
  const base = { id: useId(), name, label, hint, error, optional };
  return (
    <Frame {...base}>
      <textarea rows={3} {...rest} {...describe(base)} className={cx('control', className)} />
    </Frame>
  );
}

export function Select({ name, label, hint, error, optional, className, ...rest }: Props<'select'>) {
  const base = { id: useId(), name, label, hint, error, optional };
  return (
    <Frame {...base}>
      <select {...rest} {...describe(base)} className={cx('control', className)} />
    </Frame>
  );
}
