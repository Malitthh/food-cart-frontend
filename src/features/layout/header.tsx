import Form from 'next/form';
import Link from 'next/link';
import type { User } from '@/api/schemas';
import { BasketButton } from '@/features/basket/sheet';
import { BRAND } from '@/lib/brand';
import { ButtonLink } from '@/ui/button';
import { Icon } from '@/ui/icon';
import { Logo } from '@/ui/logo';
import { AccountMenu } from './account-menu';
import { ThemeButton } from './theme';

function Search({ id, className }: { id: string; className?: string }) {
  return (
    <Form action="/products" role="search" className={className}>
      <label htmlFor={id} className="sr-only">
        Search the shop
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3.5 grid place-items-center text-ink-soft">
          <Icon name="search" />
        </span>
        <input
          id={id}
          name="q"
          type="search"
          maxLength={60}
          placeholder="Search for food"
          className="control pl-11"
        />
      </div>
    </Form>
  );
}

/** Who can buy: customers, and guests who sign up at the checkout. */
const canBuy = (visitor: User | null) => visitor === null || visitor.role === 'customer';

type Props = { visitor: User | null; isWork?: boolean };

/** At work nobody searches for food, so on a phone that row goes to the orders. */
export function Header({ visitor, isWork }: Props) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="wrap flex items-center gap-2 py-2.5 sm:gap-4">
        <Link href="/" aria-label={`${BRAND}, home`} className="rounded-sm p-1">
          <Logo className="h-9 w-auto sm:h-11" />
        </Link>
        <Link href="/products" className="btn state hidden md:inline-flex">
          All food
        </Link>
        <Search id="search-wide" className="hidden max-w-lg flex-1 md:block" />
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <ThemeButton />
          {visitor ? (
            <AccountMenu user={{ name: visitor.name, role: visitor.role }} />
          ) : (
            <ButtonLink href="/sign-in" look="text" className="px-3">
              Sign in
            </ButtonLink>
          )}
          {canBuy(visitor) && <BasketButton />}
        </div>
      </div>
      {!isWork && <Search id="search-small" className="wrap pb-3 md:hidden" />}
    </header>
  );
}
