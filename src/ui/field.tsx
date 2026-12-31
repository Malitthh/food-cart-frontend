import type { ComponentProps, ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Icon } from './icon';

type Base = { name: string; label: string; hint?: string; error?: string; optional?: boolean };

/** The label, hint and error of a control, tied together so a screen reader hears all three. */
function Frame({ name, label, hint, error, optional, children }: Base & { children: ReactNode }) {
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={name} className="font-semibold">
        {label}
        {optional && <span className="font-normal text-ink-soft"> (optional)</span>}
      </label>
      {children}
      {hint && (
        <p id={`${name}-hint`} className="text-[0.9375rem] text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="flex items-center gap-1.5 text-[0.9375rem] font-medium text-error">
          <Icon name="warning" size={18} />
          {error}
        </p>
      )}
    </div>
  );
}

const describe = ({ name, hint, error }: Base) => ({
  id: name,
  name,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': cx(hint && `${name}-hint`, error && `${name}-error`) || undefined,
});

type Props<T extends 'input' | 'select' | 'textarea'> = Base & Omit<ComponentProps<T>, 'name'>;

export function Field({ name, label, hint, error, optional, className, ...rest }: Props<'input'>) {
  const base = { name, label, hint, error, optional };
  return (
    <Frame {...base}>
      <input {...rest} {...describe(base)} className={cx('control', className)} />
    </Frame>
  );
}

export function TextArea({ name, label, hint, error, optional, className, ...rest }: Props<'textarea'>) {
  const base = { name, label, hint, error, optional };
  return (
    <Frame {...base}>
      <textarea rows={3} {...rest} {...describe(base)} className={cx('control', className)} />
    </Frame>
  );
}

export function Select({ name, label, hint, error, optional, className, ...rest }: Props<'select'>) {
  const base = { name, label, hint, error, optional };
  return (
    <Frame {...base}>
      <select {...rest} {...describe(base)} className={cx('control', className)} />
    </Frame>
  );
}
