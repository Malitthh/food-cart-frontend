'use client';

import { useState } from 'react';
import type { OwnProduct } from '@/api/schemas';
import { containsText } from '@/lib/amounts';
import { formatDay } from '@/lib/dates';
import { CATEGORY_NAMES } from '@/lib/labels';
import { formatMoney } from '@/lib/money';
import { photoToApprove } from '@/lib/products';
import { Dialog } from '@/ui/dialog';
import { NutritionTable } from '@/ui/nutrition-table';
import { Photo } from '@/ui/photo';
import { ReviewButtons } from './review-buttons';
import { TwoPhotos } from './two-photos';

/** Everything that customers will see, and what the farm gets for it. Nobody should approve a name alone. */
function Details({ product }: { product: OwnProduct }) {
  const { bulk, contains, nutrition, offer } = product;
  const photo = photoToApprove(product);
  const facts: [string, string][] = [
    ['Farm', `${product.farm.name}, ${product.farm.town}`],
    ['Category', CATEGORY_NAMES[product.category]],
    ['Pack', product.unit],
    ['Price in the shop', formatMoney(product.priceCents)],
    ['The farm gets', formatMoney(product.farmCents)],
  ];
  if (bulk)
    facts.push([
      `For restaurants, from ${bulk.from}`,
      `${formatMoney(bulk.priceCents)}, the farm gets ${formatMoney(bulk.farmCents)}`,
    ]);
  if (offer) facts.push(['We asked', `${formatDay(offer.at)}${offer.by ? `, ${offer.by.name}` : ''}`]);
  else facts.push(['Suggested', formatDay(product.createdAt)]);
  return (
    <>
      {photo ? (
        <TwoPhotos now={product.photoId ? product : null} newId={photo} />
      ) : (
        <Photo
          image={product.image}
          photoId={product.photoId}
          category={product.category}
          sizes="(min-width: 32rem) 28rem, 90vw"
          className="max-h-72 w-full rounded-lg"
        />
      )}
      <p>{product.description}</p>
      <dl data-testid="product-facts" className="facts">
        {facts.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {nutrition ? (
        <NutritionTable nutrition={nutrition} title="Nutrition" per={`per ${nutrition.per}`} />
      ) : (
        <p className="text-ink-soft">Nobody has said which food it is, so there is no nutrition.</p>
      )}
      <p className="font-semibold">{containsText(contains) || 'No allergens that we know of'}.</p>
      {product.rejectionReason && (
        <p>
          {product.status === 'declined' ? 'The farm declined' : 'We declined'}: {product.rejectionReason}
        </p>
      )}
    </>
  );
}

/** The name of a product in a list. It covers the row and opens the product in a window. */
export function ProductWindow({ product }: { product: OwnProduct }) {
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <button
        data-testid="product-details-button"
        type="button"
        className="cover-link text-left font-semibold"
        onClick={() => setOpen(true)}
      >
        {product.name}
      </button>
      <Dialog testId="product-details" open={isOpen} onClose={() => setOpen(false)} title={product.name}>
        <div className="grid gap-5 px-6 pb-5 font-normal">
          <Details product={product} />
        </div>
        <div className="dialog-foot">
          <ReviewButtons product={product} />
        </div>
      </Dialog>
    </>
  );
}
