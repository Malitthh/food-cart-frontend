'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import type { Role } from '@/api/schemas';
import { Dialog } from '@/ui/dialog';
import { Icon } from '@/ui/icon';
import { Bar, barPlace, Place } from './bar';
import { AREAS, activeEntry, type Entry } from './menu';

const entriesOf = (role: Role) => AREAS[role]?.groups.flatMap((group) => group.entries) ?? [];
const useActive = (role: Role) => activeEntry(entriesOf(role), usePathname());

function Groups({ role }: { role: Role }) {
  const active = useActive(role);
  return AREAS[role]?.groups.map(({ title, entries }) => (
    <div key={title ?? 'first'} className="mb-4">
      {title && <h2 className="mb-1 px-3 font-text text-[0.875rem] font-semibold text-ink-soft">{title}</h2>}
      <ul className="grid gap-0.5">
        {entries.map(({ href, label, icon }) => (
          <li key={href}>
            <Link href={href} aria-current={href === active ? 'page' : undefined} className="work-link state">
              <Icon name={icon} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  ));
}

/** The menu on a wide screen. It stands still while the page scrolls. */
export function SideMenu({ role }: { role: Role }) {
  return (
    <nav aria-label="Work" className="work-side max-lg:hidden">
      <Groups role={role} />
    </nav>
  );
}

/** The menu on a phone and a tablet: the places used most, and "More" with the whole menu. */
export function WorkBar({ role }: { role: Role }) {
  const [isOpen, setOpen] = useState(false);
  const path = usePathname();
  const [seen, setSeen] = useState(path);
  const active = useActive(role);
  const entries = entriesOf(role);
  const places = (AREAS[role]?.onPhone ?? [])
    .map((href) => entries.find((entry) => entry.href === href))
    .filter((entry): entry is Entry => entry !== undefined);

  // A new page closes the menu.
  if (seen !== path) {
    setSeen(path);
    setOpen(false);
  }
  if (places.length === 0) return null;
  return (
    <>
      <Bar label="Work, the main places" className="lg:hidden">
        {[
          ...places.map((entry) => <Place key={entry.href} entry={entry} isActive={entry.href === active} />),
          <button
            key="more"
            type="button"
            aria-expanded={isOpen}
            className={barPlace(!places.some((entry) => entry.href === active))}
            onClick={() => setOpen(true)}
          >
            <Icon name="menu" size={24} />
            More
          </button>,
        ]}
      </Bar>
      <Dialog open={isOpen} onClose={() => setOpen(false)} title="Menu" sheet>
        <div className="overflow-y-auto px-3 pb-5">
          <nav aria-label="Work">
            <Groups role={role} />
          </nav>
        </div>
      </Dialog>
    </>
  );
}
