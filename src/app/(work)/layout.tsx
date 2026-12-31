import type { ReactNode } from 'react';
import { getVisitor } from '@/api/server';
import { WorkBar } from '@/features/layout/bottom-bar';
import { WorkHeader } from '@/features/layout/header';

export default async function WorkLayout({ children }: { children: ReactNode }) {
  const visitor = await getVisitor();
  return (
    <>
      <WorkHeader visitor={visitor} />
      <main id="content" className="wrap flex-1 pt-7 pb-16">
        {children}
      </main>
      {visitor && <WorkBar role={visitor.role} />}
    </>
  );
}
