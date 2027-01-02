import Link from 'next/link';
import { getApi } from '@/api/server';
import { BRAND } from '@/lib/brand';
import { formatMoney } from '@/lib/money';

const LINKS: [string, string][] = [
  ['/products', 'All food'],
  ['/menus', 'Menus'],
  ['/farms', 'The farms'],
  ['/how-it-works', `How ${BRAND} works`],
  ['/photo-credits', 'Photo credits'],
  ['https://github.com/Malitthh/food-cart-frontend', 'Source code'],
];

/** Links first on a small screen, because people come here for them. Beside each other when both have the room. */
export async function Footer() {
  const prices = await (await getApi()).prices().catch(() => null);
  return (
    <footer data-testid="site-footer" id="site-footer" className="mt-24 border-t border-line bg-surface-low">
      <div className="wrap footer">
        <nav data-testid="footer-nav" aria-label="About the shop">
          <ul>
            {LINKS.map(([href, label]) => (
              <li data-testid="footer-item" key={href}>
                <Link data-testid="footer-link" data-id={href} href={href} className="footer-link">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p>
          {prices &&
            `Delivery starts at ${formatMoney(prices.startCents)} and is free near a store ` +
              `from ${formatMoney(prices.freeFromCents)} of goods. `}
          You pay in cash at your door. {BRAND} is a practice project: nothing here is really sold.
        </p>
      </div>
    </footer>
  );
}
