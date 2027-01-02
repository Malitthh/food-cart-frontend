import Link from 'next/link';
import type { User } from '@/api/schemas';
import { BasketButton } from '@/features/basket/basket-button';
import { AccountMenu } from '@/features/layout/account-menu';
import { Bell } from '@/features/notices/bell';
import { SearchBox } from '@/features/shop/search-box';
import { BRAND } from '@/lib/brand';
import { Icon, type IconName } from '@/ui/icon';
import { Logo } from '@/ui/logo';
import { EasySwitch } from './switch';

const LINKS: { href: string; label: string; icon: IconName }[] = [
  { href: '/', label: 'Start', icon: 'home' },
  { href: '/products', label: 'All food', icon: 'all' },
  { href: '/orders', label: 'My orders', icon: 'receipt' },
];

/** Every sign has a word beside it, nothing folds away, and the way back to the normal view is always there. */
export function EasyHeader({ visitor, shelf }: { visitor: User | null; shelf?: string | undefined }) {
  return (
    <header data-testid="site-header" id="site-header" className="easy-head">
      <div className="wrap easy-row">
        <Link data-testid="logo-link" href="/" aria-label={`${BRAND}, start`} className="rounded-sm">
          <Logo className="h-11 w-auto" />
        </Link>
        <div className="easy-tools">
          {visitor && <Bell role={visitor.role} />}
          {visitor ? (
            <AccountMenu user={{ name: visitor.name, role: visitor.role, approved: visitor.approved }} />
          ) : (
            <Link data-testid="sign-in-link" href="/sign-in" className="head-link state">
              <Icon name="person" />
              Sign in
            </Link>
          )}
          <BasketButton always />
        </div>
      </div>
      <nav data-testid="shop-nav" aria-label="Shop" className="head-links">
        <ul className="wrap easy-links">
          {LINKS.map(({ href, label, icon }) => (
            <li data-testid="shop-nav-item" key={href}>
              <Link data-testid="shop-nav-link" data-id={href} href={href}>
                <Icon name={icon} />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="wrap easy-row py-3">
        <SearchBox shelf={shelf} className="min-w-60 flex-1" />
        <EasySwitch isOn />
      </div>
    </header>
  );
}
