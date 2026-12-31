'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Role } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { Icon } from '@/ui/icon';
import { activeEntry, WORK_MENU } from './menu';

/** The places of the signed-in role, always in view: people at work switch between them all day. */
export function WorkTabs({ role }: { role: Role }) {
  const entries = WORK_MENU[role];
  const active = activeEntry(entries, usePathname());
  return (
    <nav aria-label="Work" className="border-b border-line bg-surface">
      <ul className="wrap flex flex-wrap gap-x-4 max-sm:text-[0.9375rem] sm:gap-x-7">
        {entries.map(({ href, label, icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={href === active ? 'page' : undefined}
              className={cx(
                '-mb-px flex items-center gap-2 border-b-3 py-3 font-semibold hover:text-primary',
                href === active ? 'border-primary text-primary' : 'border-transparent',
              )}
            >
              <span className="max-sm:hidden">
                <Icon name={icon} size={20} />
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
