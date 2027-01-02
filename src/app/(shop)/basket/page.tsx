import type { Metadata } from 'next';
import { BasketContents } from '@/features/basket/contents';

export const metadata: Metadata = { title: 'Your basket' };

export default function BasketPage() {
  return (
    <div className="wrap pt-8">
      <h1 id="page-title" data-testid="page-title" className="mb-4 text-title">
        Your basket
      </h1>
      <BasketContents isPage />
    </div>
  );
}
