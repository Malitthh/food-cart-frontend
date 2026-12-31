import { api } from '@/api/browser';
import { ApiError, messageOf } from '@/api/client';
import type { OwnProduct } from '@/api/schemas';
import { photoToApprove } from '@/lib/products';

type Waiting = Pick<OwnProduct, 'id' | 'newPhoto'>;

const say = (words: string) => (error: unknown) => {
  const { status, details } = error instanceof ApiError ? error : { status: 0, details: { code: 'UNKNOWN' } };
  throw new ApiError(`${words} ${messageOf(error)}`, status, details);
};

/** First the photo: a product must not stand in the shop with a picture that nobody has said yes to. */
export async function approve(product: Waiting) {
  const photo = photoToApprove(product);
  if (!photo) return api.approveProduct(product.id);
  await api.approvePhoto(photo).catch(say('The photo is not approved, so the product still waits.'));
  await api.approveProduct(product.id).catch(say('The photo is approved, but the product is not.'));
}
