import type { MenuBasket, RecipeInList } from '@/api/schemas';
import { compareCosts } from './comparison';

type Props = { needs: MenuBasket; dishes: Pick<RecipeInList, 'eatingOut'>[]; isWhole?: boolean };

/** What the same meal costs elsewhere. A calm fact with its source, not an advertisement. */
export function EatingOut({ needs, dishes, isWhole }: Props) {
  const comparison = compareCosts(needs, isWhole);
  if (!comparison) return null;
  const sources = [...new Map(dishes.map(({ eatingOut }) => [eatingOut.dish, eatingOut])).values()];
  return (
    <section data-testid="eating-out-section" aria-labelledby="eating-out">
      <h3 id="eating-out" className="font-bold">
        Cooking or eating out
      </h3>
      <dl data-testid="eating-out-prices" className="mt-1 divide-y divide-line tabular-nums">
        {comparison.rows.map(({ name, value }) => (
          <div key={name} className="flex justify-between gap-4 py-1.5 last:font-bold">
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {comparison.packs && <p className="mt-2 text-[0.9375rem]">{comparison.packs}</p>}
      <p className="mt-2 text-[0.875rem] text-ink-soft">
        Food on the plates only. Salt and oil from your kitchen and delivery are not in it. Restaurant price:{' '}
        {sources.map(({ dish, source, url }, index) => (
          <span key={dish}>
            {index > 0 && '; '}
            {dish},{' '}
            <a
              data-testid="eating-out-source"
              href={url}
              target="_blank"
              rel="noopener"
              className="underline"
            >
              {source}
            </a>
          </span>
        ))}
        .
      </p>
    </section>
  );
}
