import type { Metadata } from 'next';
import Link from 'next/link';
import { getApi } from '@/api/server';
import { FarmForm } from '@/features/farm/farm-form';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Farm page' };

export default async function FarmProfilePage() {
  const farm = await (await getApi()).ownFarm();
  return (
    <>
      <PageHead title={farm ? 'Farm page' : 'Tell us about your farm'} />
      <p className="mb-6 max-w-prose text-ink-soft">
        Customers read this.{' '}
        {farm && (
          <Link href={`/farms/${farm.id}`} className="font-semibold text-primary hover:underline">
            See what they see
          </Link>
        )}
      </p>
      <FarmForm farm={farm} />
    </>
  );
}
