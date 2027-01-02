'use client';

import type { Quote, Similar, Way } from '@/api/schemas';
import { Ways } from '@/features/delivery/ways';
import { formatMoney } from '@/lib/money';
import { missingText } from '@/lib/ways';
import { Button } from '@/ui/button';
import { changeSmoothly } from '@/ui/change-smoothly';
import { Photo } from '@/ui/photo';
import { useBasketState } from './provider';
import { basket } from './store';

type Missing = Quote['missing'][number];

function Instead({ other, name, onTake }: { other: Similar; name: string; onTake: () => void }) {
  return (
    <li
      data-testid="similar-product"
      data-id={other.productId}
      className="similar-product flex items-center gap-3"
    >
      <Photo
        image={other.image}
        photoId={other.photoId}
        sizes="48px"
        className="size-12 shrink-0 rounded-sm"
      />
      <span className="min-w-0 flex-1 text-[0.9375rem] leading-snug">
        <span className="block font-semibold wrap-anywhere">{other.name}</span>
        <span className="text-ink-soft tabular-nums">
          {other.unit}, {formatMoney(other.priceCents)}
        </span>
      </span>
      <Button
        data-testid="similar-product-take"
        look="soft"
        small
        aria-label={`Take ${other.name} instead of ${name}`}
        onClick={onTake}
      >
        Take this
      </Button>
    </li>
  );
}

/** One food that the store lacks: take something like it, take fewer, or leave it out. */
function MissingLine({ line, store }: { line: Missing; store: string }) {
  const { lines, say } = useBasketState();
  const { productId, name, wanted, here, similar } = line;
  const seenCents = lines.find((entry) => entry.productId === productId)?.seenCents ?? 0;
  const keep = (quantity: number, news: string) => {
    changeSmoothly(() => basket.set(productId, quantity, seenCents));
    say(news);
  };
  const take = (other: Similar) => {
    const next = { productId: other.productId, quantity: wanted, seenCents: other.normalCents };
    changeSmoothly(() => basket.swap(productId, next));
    say(`${other.name} is in the basket instead of ${name}`);
  };
  return (
    <li
      data-testid="missing-product"
      data-id={line.productId}
      className="missing-product grid gap-3 rounded-md bg-surface-low p-4"
    >
      <p className="font-semibold">{missingText(line, store)}</p>
      {similar.length > 0 && (
        <>
          <p className="text-[0.9375rem] text-ink-soft">These are there. Take one of them instead?</p>
          <ul data-testid="similar-products" className="grid gap-3" aria-label={`Instead of ${name}`}>
            {similar.map((other) => (
              <Instead key={other.productId} other={other} name={name} onTake={() => take(other)} />
            ))}
          </ul>
        </>
      )}
      <div className="flex flex-wrap gap-2 border-t border-line pt-3">
        {here > 0 && (
          <Button
            data-testid="missing-product-less"
            look="line"
            small
            aria-label={`Take only ${here} ${name}`}
            onClick={() => keep(here, `${here} × ${name} in the basket`)}
          >
            Take only {here}
          </Button>
        )}
        <Button
          data-testid="missing-product-leave-out"
          look="line"
          small
          aria-label={`Leave out ${name}`}
          onClick={() => keep(0, `${name} is out of the basket`)}
        >
          Leave it out
        </Button>
      </div>
    </li>
  );
}

type Props = { quote: Quote; chosen: Way | undefined; onChoose: (id: string) => void; error?: string };

/** What the store lacks, with every answer a customer can give: another food, without it, or wait for it. */
export function MissingFood({ quote, chosen, onChoose, error }: Props) {
  return (
    <Ways quote={quote} chosen={chosen} onChoose={onChoose} error={error}>
      <ul data-testid="missing-products" className="mt-3 grid gap-3">
        {quote.missing.map((line) => (
          <MissingLine key={line.productId} line={line} store={quote.warehouse?.name ?? 'The store'} />
        ))}
      </ul>
    </Ways>
  );
}
