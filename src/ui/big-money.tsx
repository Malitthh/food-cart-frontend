import { cx } from '@/lib/cx';
import { formatMoney } from '@/lib/money';

/**
 * A large amount. In our heading font the "$" is taller than the digits, so here it is a small sign before them.
 * It stays one text, "$3,539.23", for a screen reader and for copying.
 */
export function BigMoney({ cents, className }: { cents: number; className?: string }) {
  const text = formatMoney(cents);
  const start = text.search(/\d/);
  return (
    <span className={cx('big-money', className)}>
      <span className="big-money-sign">{text.slice(0, start)}</span>
      {text.slice(start)}
    </span>
  );
}
