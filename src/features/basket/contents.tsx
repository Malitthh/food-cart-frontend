'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AreaDialog } from '@/features/area/area-dialog';
import { cx } from '@/lib/cx';
import { farText } from '@/lib/delivery';
import { formatMoney } from '@/lib/money';
import { NO_PICTURE } from '@/lib/pictures';
import { Button, ButtonLink } from '@/ui/button';
import { changeSmoothly } from '@/ui/change-smoothly';
import { Empty } from '@/ui/empty';
import { Icon } from '@/ui/icon';
import { Photo } from '@/ui/photo';
import { RollingNumber } from '@/ui/rolling-number';
import { type CheckedLine, stopsTheOrder, type Trouble } from './check';
import { MissingFood } from './missing-food';
import { useBasketState } from './provider';
import { Stepper } from './stepper';
import { basket, maxPerLine } from './store';
import { FarDelivery, FreeDelivery, Totals } from './totals';

const HOME_LIMIT = maxPerLine(false);

function explain(trouble: Trouble): string {
  switch (trouble.kind) {
    case 'gone':
      return 'No longer sold. Remove it to continue.';
    case 'sold-out':
      return 'Sold out. Remove it to continue.';
    case 'too-many':
      return `You can have up to ${trouble.available} today.`;
    case 'apart':
      return 'No store has this together with the rest. Order it on its own.';
    case 'price-changed':
      return `The price changed. It was ${formatMoney(trouble.fromCents)}.`;
  }
}

/** Restaurants pay less for a lot. The line says what they save, or how many more it takes. */
function bulkText({ product, quantity }: CheckedLine): string | null {
  if (!product?.offer) return null;
  const { bulk, normalCents, priceCents, offer } = product;
  if (bulk) return `Bulk price. You save ${formatMoney((normalCents - priceCents) * quantity)}.`;
  return `${formatMoney(offer.priceCents)} each from ${offer.from}`;
}

function Line({ line, withOffers, limit }: { line: CheckedLine; withOffers: boolean; limit: number }) {
  const { productId, product, quantity, trouble } = line;
  const name = product?.name ?? 'This product';
  const setQuantity = (next: number) => {
    const change = () => basket.set(productId, next, product?.normalCents ?? 0);
    // A row that leaves makes the others move up, so the eye can follow them.
    if (next === 0) changeSmoothly(change);
    else change();
  };
  const bulk = withOffers ? bulkText(line) : null;
  const isGone = trouble?.kind === 'gone' || trouble?.kind === 'sold-out';

  return (
    <li
      data-testid="basket-line"
      data-id={productId}
      className="basket-line grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-4"
      style={{ viewTransitionName: `line-${productId}` }}
    >
      <Photo
        image={product?.image ?? NO_PICTURE}
        photoId={product?.photoId}
        sizes="72px"
        className={cx('row-span-2 w-full self-start rounded-md', isGone && 'opacity-75')}
      />
      <div>
        <p className="font-semibold">
          {product ? (
            <Link data-testid="basket-line-name" href={`/products/${productId}`}>
              {name}
            </Link>
          ) : (
            name
          )}
        </p>
        <p data-testid="basket-line-price" className="text-[0.9375rem] text-ink-soft">
          {product ? `${product.unit}, ${formatMoney(product.priceCents)}` : 'Not in the shop'}
        </p>
        {bulk && (
          <p data-testid="basket-line-bulk" className="text-[0.9375rem] font-medium text-leaf">
            {bulk}
          </p>
        )}
      </div>
      <p data-testid="basket-line-total" className="self-start font-semibold tabular-nums">
        {product && !isGone && (
          <RollingNumber value={product.lineCents}>{formatMoney(product.lineCents)}</RollingNumber>
        )}
      </p>
      <div className="col-span-2 flex flex-wrap items-center gap-3">
        {isGone ? (
          <Button
            data-testid="basket-line-remove"
            look="line"
            small
            icon="trash"
            onClick={() => setQuantity(0)}
          >
            Remove {name}
          </Button>
        ) : (
          <Stepper
            name={name}
            quantity={quantity}
            max={trouble?.kind === 'too-many' ? Math.min(trouble.available, limit) : limit}
            onChange={setQuantity}
          />
        )}
        {trouble && (
          <p
            data-testid="basket-line-problem"
            className="flex items-center gap-1.5 text-[0.9375rem] font-medium text-error"
          >
            <Icon name={trouble.kind === 'price-changed' ? 'info' : 'warning'} size={18} />
            {explain(trouble)}
          </p>
        )}
        {trouble?.kind === 'too-many' && (
          <Button
            data-testid="basket-line-take"
            look="soft"
            small
            onClick={() => setQuantity(trouble.available)}
          >
            Take {trouble.available}
          </Button>
        )}
      </div>
    </li>
  );
}

/** The two questions that must be answered before anything has a price: where to, and is it near enough. */
function AreaQuestion() {
  const { area, checked } = useBasketState();
  const [isAsking, setAsking] = useState(false);
  const problem = checked && farText(checked.quote, area?.to.city ?? 'This place');
  if (area && !problem) return null;
  return (
    <div className="grid gap-3">
      <p data-testid="area-question">
        {problem ?? 'Tell us your suburb, and you see what delivery costs and when we can come.'}
      </p>
      <Button
        data-testid="area-question-button"
        look="soft"
        icon="pin"
        className="w-fit"
        onClick={() => setAsking(true)}
      >
        {problem ? 'Try another suburb' : 'Choose your suburb'}
      </Button>
      <AreaDialog area={area} open={isAsking} onClose={() => setAsking(false)} />
    </div>
  );
}

type Props = {
  onLeave?: () => void;
  /** With room for two columns. The sheet scrolls its list between the title and the sum. */
  isPage?: boolean;
};

/** The basket itself, the same in the side sheet and on its own page. */
export function BasketContents({ onLeave, isPage = false }: Props) {
  const { count, checked, isChecking, problem, checkAgain, chooseWay, limit } = useBasketState();

  if (count === 0) {
    return (
      <Empty
        icon="basket"
        title="Your basket is empty"
        action={
          <ButtonLink data-testid="to-products" href="/products" onClick={onLeave}>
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
        action={
          <Button data-testid="try-again" onClick={checkAgain}>
            Try again
          </Button>
        }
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

  const { quote, lines, way } = checked;
  const isStopped = lines.some((line) => stopsTheOrder(line.trouble));
  const list = (
    <ul
      data-testid="basket-lines"
      className={cx('divide-y divide-line', isPage ? '*:first:pt-0' : 'pl-6')}
      aria-label="Products in your basket"
    >
      {lines.map((line) => (
        <Line key={line.productId} line={line} limit={limit} withOffers={limit > HOME_LIMIT} />
      ))}
    </ul>
  );
  const missing = <MissingFood quote={quote} chosen={way} onChoose={chooseWay} />;
  const isNear = quote.warehouse !== null && quote.warehouse.km <= quote.nearKm;
  const free = isNear ? <FreeDelivery {...quote} /> : <FarDelivery {...quote} />;
  const sum = (
    <>
      {way ? (
        <Totals
          amounts={{ ...way, goodsCents: quote.goodsCents, plusCents: quote.plusCents }}
          isOld={isChecking}
        />
      ) : (
        <p className="flex justify-between text-heading font-bold tabular-nums">
          <span>Goods</span> {formatMoney(quote.goodsCents)}
        </p>
      )}
      {isStopped ? (
        <p data-testid="basket-stopped" className="font-medium text-error" role="status">
          Fix the marked lines before you check out.
        </p>
      ) : (
        <ButtonLink data-testid="to-checkout" href="/checkout" onClick={onLeave}>
          Go to checkout
        </ButtonLink>
      )}
    </>
  );

  if (isPage)
    return (
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_22rem] xl:grid-cols-[1fr_25rem]">
        <div className="grid min-w-0 content-start gap-6">
          {quote.missing.length > 0 && missing}
          {list}
        </div>
        <section
          data-testid="basket-summary"
          aria-label="What it costs"
          className="below-head grid content-start gap-5 self-start rounded-lg bg-surface-low p-5 sm:p-6"
        >
          <AreaQuestion />
          {free}
          {sum}
        </section>
      </div>
    );
  return (
    <>
      <div className="scroll-box flex-1 [--box-pad:1.5rem]">
        {list}
        <div className="grid gap-6 border-t border-line py-5 pl-6 empty:hidden">
          <AreaQuestion />
          {missing}
          {free}
        </div>
      </div>
      <div className="grid gap-4 border-t border-line bg-surface-low p-6">{sum}</div>
    </>
  );
}
