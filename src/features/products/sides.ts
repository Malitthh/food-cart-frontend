import type { z } from 'zod';
import { api } from '@/api/browser';
import type { OwnProduct } from '@/api/schemas';
import type { offerForm, productForm } from '@/lib/forms';

type Values = z.output<typeof productForm>;
type Saved = Pick<OwnProduct, 'id'>;

/** A farm and Buttercup fill in the same form. This is all that differs. */
export type Side = {
  /** The word for this side in the addresses of the back end. */
  by: 'farm' | 'staff';
  path: string;
  /** Where the list stands afterwards. */
  list: string;
  submit: string;
  added: string;
  changed: string;
  photoIsHere: string;
  photoGoesAlong: string;
  add: (values: Values) => Promise<Saved>;
  change: (id: string, values: Values) => Promise<unknown>;
  dropPhoto: (productId: string, photoId: string) => Promise<unknown>;
};

export const FARM: Side = {
  by: 'farm',
  path: '/farm/products',
  list: '/farm/products',
  submit: 'Suggest this product',
  added: 'Sent. Buttercup checks it first.',
  changed: 'Your changes are saved',
  photoIsHere: 'This product has a photo of your own.',
  photoGoesAlong: 'Your photo goes along when you save. Buttercup checks it first.',
  add: (values) => api.addProduct(values),
  change: (id, values) => api.changeProduct(id, values),
  dropPhoto: (_productId, photoId) => api.deletePhoto(photoId),
};

export const BUTTERCUP: Side = {
  by: 'staff',
  path: '/office/products',
  list: '/office/products?view=asked',
  submit: 'Ask the farm',
  added: 'The farm can answer now',
  changed: 'The farm sees the new offer',
  photoIsHere: 'The offer has a photo of our own.',
  photoGoesAlong: 'The photo goes along when you save.',
  add: (values) => api.offerProduct(values as z.output<typeof offerForm>),
  change: (id, values) => api.changeOffer(id, values),
  dropPhoto: (productId) => api.dropOfferPhoto(productId),
};
