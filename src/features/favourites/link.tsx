import Link from 'next/link';
import { FAVOURITES } from '@/features/layout/menu';
import { Icon } from '@/ui/icon';

/** For wide screens. On a phone the bar at the bottom has the favourites. */
export function FavouritesLink() {
  return (
    <Link
      data-testid="favourites-link"
      href={FAVOURITES.href}
      title={FAVOURITES.label}
      className="head-link state max-md:hidden"
    >
      <Icon name={FAVOURITES.icon} size={24} />
      <span className="max-[90rem]:sr-only">{FAVOURITES.label}</span>
    </Link>
  );
}
