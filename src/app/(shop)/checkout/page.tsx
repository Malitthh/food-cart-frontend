import type { Metadata } from 'next';
import { getApi, requireRole } from '@/api/server';
import { Checkout } from '@/features/checkout/checkout';

export const metadata: Metadata = { title: 'Checkout' };

export default async function CheckoutPage() {
  const { name, phone, address } = await requireRole(['customer'], '/checkout');
  const days = await (await getApi()).deliveryDays();
  return (
    <div className="wrap max-w-6xl pt-10">
      <h1 className="mb-8 text-title">Checkout</h1>
      <Checkout customer={{ name, phone, address }} days={days} now={new Date()} />
    </div>
  );
}
