import Link from 'next/link';
import { getApi } from '@/api/server';
import { BRAND } from '@/lib/brand';
import { formatMoney } from '@/lib/money';
import { ThemeButton } from './theme';

export async function Footer() {
  const prices = await (await getApi()).prices().catch(() => null);
  return (
    <footer className="mt-24 border-t border-line bg-surface-low">
      <div className="wrap grid gap-x-12 gap-y-6 py-10 text-[0.9375rem] sm:grid-cols-[1fr_auto]">
        <p className="max-w-prose text-ink-soft">
          {prices &&
            `Delivery starts at ${formatMoney(prices.startCents)} and is free near our warehouses ` +
              `from ${formatMoney(prices.freeFromCents)} of goods. `}
          You pay in cash at your door. {BRAND} is a practice project: nothing here is really sold.
        </p>
        <nav aria-label="About the shop">
          <ul className="flex flex-wrap gap-x-6 font-semibold [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
            <li>
              <Link href="/products">All food</Link>
            </li>
            <li>
              <Link href="/menus">Menus</Link>
            </li>
            <li>
              <Link href="/farms">Our farms</Link>
            </li>
            <li>
              <Link href="/how-it-works">How {BRAND} works</Link>
            </li>
            <li>
              <Link href="/photo-credits">Photo credits</Link>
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
