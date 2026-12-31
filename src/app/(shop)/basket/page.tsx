import type { Metadata } from 'next';
import { BasketContents } from '@/features/basket/contents';

export const metadata: Metadata = { title: 'Your basket' };

export default function BasketPage() {
  return (
    <div className="wrap [--measure:48rem] pt-10">
      <h1 className="mb-4 text-title">Your basket</h1>
      <div className="overflow-hidden rounded-lg border border-line">
        <BasketContents />
      </div>
    </div>
  );
}
