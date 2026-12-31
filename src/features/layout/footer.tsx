import Link from 'next/link';
import { BRAND } from '@/lib/brand';
import { DELIVERY_CENTS, FREE_DELIVERY_FROM_CENTS, formatMoney } from '@/lib/money';
import { ThemeButton } from './theme';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-surface-low">
      <div className="wrap grid gap-x-12 gap-y-6 py-10 text-[0.9375rem] sm:grid-cols-[1fr_auto]">
        <p className="max-w-prose text-ink-soft">
          Delivery costs {formatMoney(DELIVERY_CENTS)} and is free from{' '}
          {formatMoney(FREE_DELIVERY_FROM_CENTS)} of goods. You pay in cash at your door. {BRAND} is a
          practice project: nothing here is really sold.
        </p>
        <nav aria-label="About the shop">
          <ul className="flex flex-wrap gap-x-6 font-semibold [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
            <li>
              <Link href="/products">All food</Link>
            </li>
            <li>
              <Link href="/about">How it works</Link>
            </li>
            <li>
              <a href="https://github.com/Malitthh/food-cart-frontend">Source code</a>
            </li>
          </ul>
          <ThemeButton className="btn btn-line btn-small state mt-4" />
        </nav>
      </div>
    </footer>
  );
}
