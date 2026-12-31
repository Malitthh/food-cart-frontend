import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cx } from '@/lib/cx';
import { TurningWheel } from './cart';
import { Icon, type IconName } from './icon';

type Look = 'filled' | 'soft' | 'line' | 'danger' | 'accent' | 'text';
type Shared = { look?: Look; small?: boolean; icon?: IconName };

const classes = (look: Look, small?: boolean, extra?: string) =>
  cx('btn state', look !== 'text' && `btn-${look}`, small && 'btn-small', extra);

type ButtonProps = ComponentProps<'button'> & Shared & { busy?: boolean };

export function Button({
  look = 'filled',
  small,
  icon,
  busy,
  disabled,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={classes(look, small, className)}
    >
      {busy ? <TurningWheel size={20} /> : icon && <Icon name={icon} size={20} />}
      {busy ? 'Please wait…' : children}
    </button>
  );
}

type LinkProps = ComponentProps<typeof Link> & Shared;

export function ButtonLink({ look = 'filled', small, icon, className, children, ...rest }: LinkProps) {
  return (
    <Link {...rest} className={classes(look, small, className)}>
      {icon && <Icon name={icon} size={20} />}
      {children}
    </Link>
  );
}

type IconButtonProps = ComponentProps<'button'> & { icon: IconName; label: string };

export function IconButton({ icon, label, className, ...rest }: IconButtonProps) {
  return (
    <button type="button" aria-label={label} {...rest} className={cx('icon-btn state', className)}>
      <Icon name={icon} />
    </button>
  );
}
