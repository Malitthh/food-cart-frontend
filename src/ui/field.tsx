'use client';

import { type ComponentProps, type ReactNode, useState } from 'react';
import { cx } from '@/lib/cx';
import { Icon } from './icon';
import { useNames } from './named-form';

export type Texts = {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  /** For a name that holds an id, such as "caption-12". Without it the test id follows from the name. */
  testId?: string;
};
type Base = Texts & { id: string; testId: string };

/** Everything that label, control, hint and error share. */
export function useBase(texts: Texts): Base {
  const names = useNames(texts.name);
  return { ...texts, id: names.id, testId: texts.testId ?? names.testId };
}

/** What is wrong, in words and with a sign. */
export function ErrorText({ id, testId, children }: { id: string; testId: string; children?: string }) {
  if (!children) return null;
  return (
    <p
      id={id}
      data-testid={testId}
      className="flex items-start gap-1.5 text-[0.9375rem] font-medium text-error"
    >
      <span className="mt-0.5 shrink-0">
        <Icon name="warning" size={18} />
      </span>
      {children}
    </p>
  );
}

/** The label, hint and error of a control, tied together so a screen reader hears all three. */
export function Frame({
  id,
  testId,
  label,
  hint,
  error,
  optional,
  children,
}: Base & { children: ReactNode }) {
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
        <ErrorText id={`${id}-error`} testId={`${testId}-error`}>
          {error}
        </ErrorText>
      </div>
    </div>
  );
}

export const describe = ({ id, testId, name, hint, error }: Base) => ({
  id,
  name,
  'data-testid': `${testId}-input`,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': cx(hint && `${id}-hint`, error && `${id}-error`) || undefined,
});

type Props<T extends 'input' | 'select' | 'textarea'> = Texts & Omit<ComponentProps<T>, 'name' | 'id'>;

export function Field({ name, label, hint, error, optional, testId, className, ...rest }: Props<'input'>) {
  const base = useBase({ name, label, hint, error, optional, testId });
  return (
    <Frame {...base}>
      <input {...rest} {...describe(base)} className={cx('control', className)} />
    </Frame>
  );
}

/** Seeing what you type beats typing it twice. It starts hidden, because somebody may look over your shoulder. */
export function PasswordField({ name, label, hint, error, className, ...rest }: Props<'input'>) {
  const [isShown, setShown] = useState(false);
  const base = useBase({ name, label, hint, error });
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
          data-testid={`${base.testId}-toggle`}
          onClick={() => setShown(!isShown)}
          className="state absolute inset-y-1 right-1 rounded-md px-3 text-[0.9375rem] font-semibold text-primary"
        >
          {isShown ? 'Hide' : 'Show'}
        </button>
      </span>
    </Frame>
  );
}

export function TextArea({
  name,
  label,
  hint,
  error,
  optional,
  testId,
  className,
  ...rest
}: Props<'textarea'>) {
  const base = useBase({ name, label, hint, error, optional, testId });
  return (
    <Frame {...base}>
      <textarea rows={3} {...rest} {...describe(base)} className={cx('control', className)} />
    </Frame>
  );
}

export function Select({ name, label, hint, error, optional, testId, className, ...rest }: Props<'select'>) {
  const base = useBase({ name, label, hint, error, optional, testId });
  return (
    <Frame {...base}>
      <select {...rest} {...describe(base)} className={cx('control', className)} />
    </Frame>
  );
}
