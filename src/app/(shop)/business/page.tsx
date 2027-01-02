import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { BusinessForm } from '@/features/account/business-form';
import { Notice } from '@/ui/notice';

export const metadata: Metadata = { title: 'Business details' };

export default async function BusinessPage() {
  const business = await (await getApi()).business();
  return (
    <div className="wrap [--measure:42rem] pt-10">
      <h1 id="page-title" data-testid="page-title" className="text-title">
        Business details
      </h1>
      <p className="mt-2 mb-6 text-ink-soft">
        They are on your orders. With them you also pay the restaurant price for larger numbers.
      </p>
      {!business && (
        <Notice kind="info" className="mb-6">
          Until we have these, you pay the same prices as a home.
        </Notice>
      )}
      <BusinessForm business={business} />
    </div>
  );
}
