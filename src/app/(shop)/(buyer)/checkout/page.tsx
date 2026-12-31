import type { Metadata } from 'next';
import { requireRole } from '@/api/server';
import { Checkout } from '@/features/checkout/checkout';

export const metadata: Metadata = { title: 'Checkout' };

export default async function CheckoutPage() {
  const { name, phone, address, role } = await requireRole(['customer', 'restaurant']);
  return (
    <div className="wrap [--measure:72rem] pt-10">
      <h1 className="mb-8 text-title">Checkout</h1>
      <Checkout customer={{ name, phone, address, role }} now={new Date()} />
    </div>
  );
}
