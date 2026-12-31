import type { ReactNode } from 'react';
import { getVisitor } from '@/api/server';
import { countWaiting } from '@/features/layout/waiting';
import { WorkFrame } from '@/features/layout/work-frame';

/** When the back end does not say who is here, the frame stays, and the page inside says what happened. */
export default async function WorkLayout({ children }: { children: ReactNode }) {
  const visitor = await getVisitor().catch(() => null);
  return (
    <WorkFrame visitor={visitor} counts={visitor ? await countWaiting(visitor.role) : {}}>
      {children}
    </WorkFrame>
  );
}
