import type { Metadata } from 'next';
import { OwnReviews } from '@/features/ratings/own-reviews';
import type { RawParams } from '@/lib/params';

export const metadata: Metadata = { title: 'Reviews' };

export default async function DriverReviewsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  return <OwnReviews path="/drive/reviews" params={await searchParams} />;
}
