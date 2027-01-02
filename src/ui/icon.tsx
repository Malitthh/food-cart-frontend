import type { Category } from '@/api/schemas';

export type IconName =
  | 'search'
  | 'basket'
  | 'person'
  | 'menu'
  | 'close'
  | 'add'
  | 'remove'
  | 'trash'
  | 'check'
  | 'warning'
  | 'info'
  | 'sun'
  | 'moon'
  | 'next'
  | 'arrow'
  | 'back'
  | 'receipt'
  | 'box'
  | 'van'
  | 'users'
  | 'chart'
  | 'signout'
  | 'store'
  | 'download'
  | 'edit'
  | 'lock'
  | 'all'
  | 'home'
  | 'heart'
  | 'heart-full'
  | 'star'
  | 'star-full'
  | 'clock'
  | 'again'
  | 'pin'
  | 'barn'
  | 'warehouse'
  | 'wheel'
  | 'coins'
  | 'transfer'
  | 'kitchen'
  | 'plus'
  | 'phone'
  | 'pot'
  | 'printer'
  | 'images'
  | 'calendar'
  | 'paper'
  | 'bell'
  | 'walk'
  | 'bicycle'
  | 'motorbike'
  | 'lorry'
  | 'larger'
  | Category;

/**
 * Phosphor, bold weight, for the whole product.
 * Decoration only: the words next to it, or the button's label, say what it means.
 */
export function Icon({ name, size = 22 }: { name: IconName; size?: number | string }) {
  return (
    <svg width={size} height={size} fill="currentColor" aria-hidden="true" className="shrink-0">
      <use href={`/icons.svg#${name}`} />
    </svg>
  );
}
