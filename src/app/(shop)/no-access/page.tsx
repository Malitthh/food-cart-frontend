import type { Metadata } from 'next';
import { getVisitor } from '@/api/server';
import { homeOf } from '@/features/layout/menu';
import { ROLE_NAMES } from '@/lib/labels';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';

export const metadata: Metadata = { title: 'Not for this account' };

export default async function NoAccessPage() {
  const visitor = await getVisitor();
  return (
    <Empty
      icon="lock"
      as="h1"
      title="This page is not for your account"
      action={<ButtonLink href={visitor ? homeOf(visitor.role) : '/'}>Go to your start page</ButtonLink>}
      className="py-24"
    >
      {visitor
        ? `You are signed in as ${visitor.name}, ${ROLE_NAMES[visitor.role].toLowerCase()}.`
        : 'You are not signed in.'}
    </Empty>
  );
}
