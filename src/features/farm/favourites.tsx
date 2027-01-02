'use client';

import type { OwnProduct } from '@/api/schemas';
import { FAVOURITES } from '@/lib/limits';
import { useNames } from '@/ui/named-form';
import { Photo } from '@/ui/photo';

export type Choice = Pick<OwnProduct, 'id' | 'name' | 'unit' | 'image' | 'photoId' | 'category'>;
type Props = { products: Choice[]; chosen: string[]; onChange: (ids: string[]) => void };

/** The products a farm is proud of. When the places are taken, the others wait until one is free again. */
export function Favourites({ products, chosen, onChange }: Props) {
  const hint = `${useNames('favourites').id}-hint`;
  const isFull = chosen.length >= FAVOURITES;
  return (
    <fieldset data-testid="farm-favourites" aria-describedby={hint}>
      <legend className="font-semibold">
        Your favourites <span className="font-normal text-ink-soft">(optional)</span>
      </legend>
      <p id={hint} className="mt-1 mb-2 text-[0.9375rem] text-ink-soft tabular-nums">
        They stand first on your page. {chosen.length} of {FAVOURITES} chosen.
      </p>
      <ul data-testid="farm-favourite-list" className="favourite-choice scroll-box">
        {products.map(({ id, name, unit, image, photoId, category }) => {
          const isChosen = chosen.includes(id);
          return (
            <li data-testid="farm-favourite" data-id={id} key={id}>
              <label className="choice">
                <input
                  data-testid="farm-favourite-input"
                  value={id}
                  type="checkbox"
                  checked={isChosen}
                  disabled={isFull && !isChosen}
                  onChange={() => onChange(isChosen ? chosen.filter((one) => one !== id) : [...chosen, id])}
                />
                <Photo
                  image={image}
                  photoId={photoId}
                  category={category}
                  sizes="44px"
                  className="size-11 rounded-sm"
                />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{name}</span>
                  <span className="block truncate text-[0.875rem]">{unit}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
