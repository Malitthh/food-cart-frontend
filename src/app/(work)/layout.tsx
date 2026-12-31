import type { ReactNode } from 'react';
import { getVisitor } from '@/api/server';
import { Header } from '@/features/layout/header';
import { WorkTabs } from '@/features/layout/work-tabs';

export default async function WorkLayout({ children }: { children: ReactNode }) {
  const visitor = await getVisitor();
  return (
    <>
      <Header visitor={visitor} isWork />
      {visitor && <WorkTabs role={visitor.role} />}
      <main id="content" className="wrap flex-1 pt-7 pb-16">
        {children}
      </main>
    </>
  );
}
