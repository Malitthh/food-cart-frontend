'use client';

import Link from 'next/link';
import { cx } from '@/lib/cx';
import { formatMoney } from '@/lib/money';
import { NO_PICTURE } from '@/lib/pictures';
import { Button, ButtonLink } from '@/ui/button';
import { changeSmoothly } from '@/ui/change-smoothly';
import { Empty } from '@/ui/empty';
import { Icon } from '@/ui/icon';
import { Photo } from '@/ui/photo';
import { RollingNumber } from '@/ui/rolling-number';
import { type CheckedLine, stopsTheOrder, type Trouble } from './check';
import { useBasketState } from './provider';
import { Stepper } from './stepper';
import { basket } from './store';
import { FreeDelivery, Totals } from './totals';

function explain(trouble: Trouble): string {
  switch (trouble.kind) {
    case 'gone':
      return 'No longer sold. Remove it to continue.';
    case 'sold-out':
      return 'Sold out. Remove it to continue.';
    case 'too-many':
      return `Only ${trouble.available} left.`;
    case 'price-changed':
      return `The price changed. It was ${formatMoney(trouble.fromCents)}.`;
  }
}

function Line({ line }: { line: CheckedLine }) {
  const { productId, product, quantity, trouble } = line;
  const name = product?.name ?? 'This product';
  const setQuantity = (next: number) => {
    const change = () => basket.set(productId, next, product?.priceCents ?? 0);
    // A row that leaves makes the others move up, so the eye can follow them.
    if (next === 0) changeSmoothly(change);
    else change();
  };
  const isGone = trouble?.kind === 'gone' || trouble?.kind === 'sold-out';

  return (
    <li
      className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-x-4 gap-y-2 py-4"
      style={{ viewTransitionName: `line-${productId}` }}
    >
      <Photo
        image={product?.image ?? NO_PICTURE}
        sizes="72px"
        className={cx('row-span-2 w-full self-start rounded-md', isGone && 'opacity-50 grayscale')}
      />
      <div>
        <p className="font-semibold">
          {product ? <Link href={`/products/${productId}`}>{name}</Link> : name}
        </p>
        <p className="text-[0.9375rem] text-ink-soft">
          {product ? `${product.unit}, ${formatMoney(product.priceCents)}` : 'Not in the shop'}
        </p>
      </div>
      <p className="self-start font-semibold tabular-nums">
        {product && !isGone && (
          <RollingNumber value={product.lineCents}>{formatMoney(product.lineCents)}</RollingNumber>
        )}
      </p>
      <div className="col-span-2 flex flex-wrap items-center gap-3">
        {isGone ? (
          <Button look="line" small icon="trash" onClick={() => setQuantity(0)}>
            Remove {name}
          </Button>
        ) : (
          <Stepper
            name={name}
            quantity={quantity}
            max={trouble?.kind === 'too-many' ? trouble.available : Number.POSITIVE_INFINITY}
            onChange={setQuantity}
          />
        )}
        {trouble && (
          <p className="flex items-center gap-1.5 text-[0.9375rem] font-medium text-error">
            <Icon name={trouble.kind === 'price-changed' ? 'info' : 'warning'} size={18} />
            {explain(trouble)}
          </p>
        )}
        {trouble?.kind === 'too-many' && (
          <Button look="soft" small onClick={() => setQuantity(trouble.available)}>
            Take {trouble.available}
          </Button>
        )}
      </div>
    </li>
  );
}

/** The basket itself, the same in the side sheet and on its own page. */
export function BasketContents({ onLeave }: { onLeave?: () => void }) {
  const { count, checked, isChecking, problem, checkAgain } = useBasketState();

  if (count === 0) {
    return (
      <Empty
        icon="basket"
        title="Your basket is empty"
        action={
          <ButtonLink href="/products" onClick={onLeave}>
            Fill it
          </ButtonLink>
        }
      >
        Add some fruit, or whatever is for dinner.
      </Empty>
    );
  }
  if (problem) {
    return (
      <Empty
        icon="warning"
        title="We could not check your basket"
        action={<Button onClick={checkAgain}>Try again</Button>}
      >
        {problem} Your basket is safe in this browser.
      </Empty>
    );
  }
  if (!checked) {
    return (
      <div className="grid gap-3 p-6" role="status">
        <span className="sr-only">Checking prices and stock</span>
        <div className="skeleton h-20" />
        <div className="skeleton h-20" />
      </div>
    );
  }

  const isStopped = checked.lines.some((line) => stopsTheOrder(line.trouble));
  return (
    <>
      <ul
        className="min-h-0 flex-1 divide-y divide-line overflow-y-auto px-6"
        aria-label="Products in your basket"
      >
        {checked.lines.map((line) => (
          <Line key={line.productId} line={line} />
        ))}
      </ul>
      <div className="grid gap-4 border-t border-line bg-surface-low p-6">
        <FreeDelivery goodsCents={checked.quote.goodsCents} />
        <Totals amounts={checked.quote} isOld={isChecking} />
        {isStopped ? (
          <p className="font-medium text-error" role="status">
            Fix the lines marked above before you check out.
          </p>
        ) : (
          <ButtonLink href="/checkout" onClick={onLeave}>
            Go to checkout
          </ButtonLink>
        )}
      </div>
    </>
  );
}
