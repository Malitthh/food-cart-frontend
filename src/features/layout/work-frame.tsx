import Link from 'next/link';
import type { ReactNode } from 'react';
import type { User } from '@/api/schemas';
import { BRAND } from '@/lib/brand';
import { Logo } from '@/ui/logo';
import { AccountMenu } from './account-menu';
import { AREAS } from './menu';
import { SideMenu, WorkBar } from './work-menu';

/** Work looks different from the shop: a menu at the side, no pictures, and the room goes to the tables. */
export function WorkFrame({ visitor, children }: { visitor: User | null; children: ReactNode }) {
  const area = visitor ? AREAS[visitor.role] : undefined;
  const person = visitor && { name: visitor.name, role: visitor.role };
  const hasMenu = area !== undefined && area.groups.length > 0;
  const title = (
    <Link
      href={area?.home ?? '/'}
      aria-label={`${BRAND} ${area?.name ?? ''}, home`}
      className="flex w-fit items-center gap-2.5 rounded-sm"
    >
      <Logo className="h-8 w-auto" />
      {area && <span className="border-l border-line pl-2.5 font-semibold text-ink-soft">{area.name}</span>}
    </Link>
  );
  return (
    <div className={hasMenu ? 'flex flex-1 flex-col lg:flex-row' : 'flex flex-1 flex-col'}>
      {hasMenu && person && (
        <aside className="sticky top-0 flex h-dvh w-60 shrink-0 flex-col gap-5 border-r border-line bg-surface-low px-3 py-4 max-lg:hidden">
          <div className="px-3">{title}</div>
          <SideMenu person={person} />
        </aside>
      )}
      <header className={hasMenu ? 'work-top lg:hidden' : 'work-top'}>
        {title}
        {person && <AccountMenu user={person} />}
      </header>
      <main id="content" className="work-page">
        <div className="work-content">{children}</div>
      </main>
      {person && <WorkBar person={person} />}
    </div>
  );
}
