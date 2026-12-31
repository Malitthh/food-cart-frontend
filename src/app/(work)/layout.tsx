import type { ReactNode } from 'react';
import { getVisitor } from '@/api/server';
import { countWaiting } from '@/features/layout/waiting';
import { WorkFrame } from '@/features/layout/work-frame';

export default async function WorkLayout({ children }: { children: ReactNode }) {
  const visitor = await getVisitor();
  return (
    <WorkFrame visitor={visitor} counts={visitor ? await countWaiting(visitor.role) : {}}>
      {children}
    </WorkFrame>
  );
}
