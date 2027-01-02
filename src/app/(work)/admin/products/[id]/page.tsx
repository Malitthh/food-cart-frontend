import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { toQuery } from '@/api/client';
import { getApi, orNotFound } from '@/api/server';
import { ProductForm } from '@/features/products/product-form';
import { WithdrawOffer } from '@/features/staff/withdraw-offer';
import { formatDay } from '@/lib/dates';
import { ADMIN_PRODUCT_NAMES } from '@/lib/labels';
import { isOffer } from '@/lib/products';
import { Notice } from '@/ui/notice';
import { ProductTag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Change an offer' };

/** Only our own offers can be changed here. A product that a farm has accepted belongs to the farm. */
export default async function OfferPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const api = await getApi();
  const [product, terms, foods] = await Promise.all([
    orNotFound(api.staffProduct(id)),
    api.terms(),
    api.foods(),
  ]);
  if (!isOffer(product)) redirect(`/admin/products${toQuery({ view: 'all', q: product.name })}`);
  const { name, farm, offer, status } = product;
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 id="page-title" data-testid="page-title" className="text-title">
          {name}
        </h1>
        <ProductTag status={status} names={ADMIN_PRODUCT_NAMES} />
        <WithdrawOffer id={id} name={name} />
        <p className="w-full text-ink-soft">
          For {farm.name}, {farm.town}.{' '}
          {offer && `Asked ${formatDay(offer.at)}${offer.by ? ` by ${offer.by.name}` : ''}.`}
        </p>
      </div>
      {status === 'declined' && (
        <Notice className="mb-6 max-w-4xl">
          {farm.name} declined: {product.rejectionReason} Change the offer and save, and we ask again.
        </Notice>
      )}
      <ProductForm product={product} terms={terms} foods={foods} farms={[farm]} />
    </>
  );
}
