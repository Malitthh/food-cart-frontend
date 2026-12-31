import type { OwnProduct } from '@/api/schemas';
import { formatMoney } from '@/lib/money';

type Fact = { name: string; value: string };

const bulkWords = ({ bulk }: OwnProduct) =>
  bulk ? `You get ${formatMoney(bulk.farmCents)} each from ${bulk.from}` : 'No price for many';

/** What a farmer agrees to, in words. Two versions of an offer are compared line by line. */
const factsOf = (offer: OwnProduct): Fact[] => [
  { name: 'Name', value: offer.name },
  { name: 'Pack', value: offer.unit },
  { name: 'You get', value: formatMoney(offer.farmCents) },
  { name: 'For restaurants', value: bulkWords(offer) },
  { name: 'Description', value: offer.description },
];

/** Buttercup may change an offer while the farmer reads it. Then the screen says what is different now. */
export function changesOf(before: OwnProduct, now: OwnProduct): (Fact & { before: string })[] {
  const old = factsOf(before);
  const changed = factsOf(now).flatMap((fact, index) => {
    const was = old[index]?.value ?? '';
    return was === fact.value ? [] : [{ ...fact, before: was }];
  });
  if (before.photoId === now.photoId && before.image === now.image) return changed;
  return [...changed, { name: 'Picture', value: 'another one', before: 'the old one' }];
}
