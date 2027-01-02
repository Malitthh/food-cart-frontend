import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cx } from '@/lib/cx';
import { Icon, type IconName } from './icon';

type Look = 'filled' | 'soft' | 'line' | 'danger' | 'accent' | 'photo' | 'text';
type Shared = {
  look?: Look;
  small?: boolean;
  icon?: IconName;
  /** What a test finds it by. See docs/LOCATORS.md. */
  'data-testid': string;
};

const classes = (look: Look, small?: boolean, extra?: string) =>
  cx('btn state', look !== 'text' && `btn-${look}`, small && 'btn-small', extra);

type ButtonProps = ComponentProps<'button'> &
  Shared & {
    busy?: boolean;
    /** The page cannot answer a click yet. The button looks as always, and waits. */
    early?: boolean;
    /** Shown while busy, for an answer that may take a moment. The button is wide enough for it from the start. */
    busyText?: string;
  };

/** While it is busy it keeps its width, so nothing around it jumps. */
export function Button({
  look = 'filled',
  small,
  icon,
  busy,
  busyText,
  early,
  disabled,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || busy || early}
      aria-busy={busy || early || undefined}
      className={classes(look, small, className)}
    >
      <span className={cx('btn-face', busy && 'invisible')}>
        {icon && <Icon name={icon} size={20} />}
        {children}
      </span>
      {(busy || busyText) && (
        <span className={cx('btn-face', !busy && 'invisible')}>
          <span aria-hidden="true" className="ring" />
          {busyText ?? <span className="sr-only">Please wait</span>}
        </span>
      )}
    </button>
  );
}

type LinkProps = ComponentProps<typeof Link> &
  Shared & {
    /** Where the link goes: an arrow that moves a little under the mouse. */
    iconAfter?: IconName;
  };

export function ButtonLink({
  look = 'filled',
  small,
  icon,
  iconAfter,
  className,
  children,
  ...rest
}: LinkProps) {
  return (
    <Link {...rest} className={classes(look, small, className)}>
      {icon && <Icon name={icon} size={20} />}
      {children}
      {iconAfter && (
        <span className="icon-after">
          <Icon name={iconAfter} size={20} />
        </span>
      )}
    </Link>
  );
}

type IconButtonProps = ComponentProps<'button'> & { icon: IconName; label: string; 'data-testid': string };

export function IconButton({ icon, label, className, ...rest }: IconButtonProps) {
  return (
    <button type="button" aria-label={label} {...rest} className={cx('icon-btn state', className)}>
      <Icon name={icon} />
    </button>
  );
}
