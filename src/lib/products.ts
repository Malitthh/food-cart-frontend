import type { OwnProduct } from '@/api/schemas';

/** Buttercup asked for it, and the farm has not said yes. It belongs to Buttercup until then. */
export const isOffer = ({ status }: Pick<OwnProduct, 'status'>) =>
  status === 'offered' || status === 'declined';

/** What is for sale, or comes back to a shelf, cannot be deleted. The back end checks more than this. */
export const mayDelete = ({ status, stock }: Pick<OwnProduct, 'status' | 'stock'>) =>
  (status === 'draft' || status === 'rejected') && stock === 0;

/** The photo that waits for Buttercup. One that was declined does not come back like this. */
export const photoToApprove = ({ newPhoto }: Pick<OwnProduct, 'newPhoto'>) =>
  newPhoto?.status === 'draft' ? newPhoto.id : null;
