import type { ReactNode } from 'react';
import { getVisitor } from '@/api/server';
import { WorkFrame } from '@/features/layout/work-frame';

export default async function WorkLayout({ children }: { children: ReactNode }) {
  return <WorkFrame visitor={await getVisitor()}>{children}</WorkFrame>;
}
