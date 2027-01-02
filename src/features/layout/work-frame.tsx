import Link from 'next/link';
import type { ReactNode } from 'react';
import type { User } from '@/api/schemas';
import { Bell } from '@/features/notices/bell';
import { BRAND } from '@/lib/brand';
import { Logo } from '@/ui/logo';
import { AccountMenu } from './account-menu';
import { AREAS, type Counts } from './menu';
import { ThemeButton } from './theme';
import { SideMenu, WorkBar } from './work-menu';

/** Work looks different from the shop: a menu at the side, tables, and the colour of the role instead of sky blue. */
type Props = { visitor: User | null; counts?: Counts; children: ReactNode };

export function WorkFrame({ visitor, counts = {}, children }: Props) {
  const area = visitor?.approved ? AREAS[visitor.role] : undefined;
  const hasMenu = visitor !== null && area !== undefined && area.groups.length > 0;
  return (
    <div data-role={visitor?.role} className="contents">
      <header data-testid="site-header" id="site-header" className="work-top">
        <Link
          data-testid="logo-link"
          href={area?.home ?? '/'}
          aria-label={`${BRAND} ${area?.name ?? ''}, home`}
          className="flex w-fit items-baseline gap-2.5 rounded-sm"
        >
          <Logo className="h-8 w-auto" />
          {area && (
            // The word stands on the same line as the letters of the logo. The wings above do not count.
            <span className="flex items-baseline gap-2.5 leading-none font-semibold text-ink-soft max-[22.5rem]:hidden">
              <span className="h-6 w-px bg-line" />
              {area.name}
            </span>
          )}
        </Link>
        <div className="flex items-center md:gap-1">
          <ThemeButton />
          {visitor && <Bell role={visitor.role} />}
          {visitor && (
            <AccountMenu
              user={{ name: visitor.name, role: visitor.role, approved: visitor.approved }}
              isAtWork
            />
          )}
        </div>
      </header>
      <div className="flex flex-1">
        {hasMenu && <SideMenu role={visitor.role} counts={counts} />}
        <main data-testid="main" id="content" className="work-page">
          <div className="work-content">{children}</div>
        </main>
      </div>
      {hasMenu && <WorkBar role={visitor.role} counts={counts} />}
    </div>
  );
}
