'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { api } from '@/api/browser';
import { messageOf } from '@/api/client';
import type { User } from '@/api/schemas';
import { ROLE_NAMES } from '@/lib/labels';
import { Icon } from '@/ui/icon';
import { useToast } from '@/ui/toast';
import { FAVOURITES, ORDERS, WORK_MENU } from './menu';
import { ThemeButton } from './theme';

const CUSTOMER_LINKS = [{ ...ORDERS, label: 'My orders' }, FAVOURITES];

/** A button that opens a list of links. Not an ARIA menu: plain links keep Tab and "open in a new tab" working. */
export function AccountMenu({ user }: { user: Pick<User, 'name' | 'role'> }) {
  const [isOpen, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const path = usePathname();
  const toast = useToast();

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new page closes the list
  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    if (!isOpen) return;
    const close = (event: Event) => {
      const isEscape = event instanceof KeyboardEvent && event.key === 'Escape';
      const isOutside = !(event instanceof KeyboardEvent) && !ref.current?.contains(event.target as Node);
      if (isEscape || isOutside) setOpen(false);
      if (isEscape) ref.current?.querySelector('button')?.focus();
    };
    const events = ['keydown', 'pointerdown', 'focusin'];
    for (const name of events) document.addEventListener(name, close);
    return () => {
      for (const name of events) document.removeEventListener(name, close);
    };
  }, [isOpen]);

  const signOut = async () => {
    try {
      await api.signOut();
      router.push('/');
      router.refresh();
    } catch (error) {
      toast(messageOf(error), true);
    }
  };

  const links = [...(user.role === 'customer' ? CUSTOMER_LINKS : WORK_MENU[user.role])];
  const row = 'state flex items-center gap-3 min-h-11 rounded-md px-3 py-2 text-left';
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="account-menu"
        onClick={() => setOpen(!isOpen)}
        className="head-link state"
      >
        <Icon name="person" size={24} />
        {user.name.split(' ')[0]}
      </button>
      <div
        id="account-menu"
        hidden={!isOpen}
        className="absolute right-0 z-50 mt-2 w-60 rounded-lg border border-line bg-surface p-2 shadow-floating"
      >
        <p className="px-3 pt-1.5 pb-2.5 text-[0.9375rem] text-ink-soft">
          {user.name}, {ROLE_NAMES[user.role].toLowerCase()}
        </p>
        <ul>
          {links.map(({ href, label, icon }) => (
            <li key={href}>
              <Link href={href} className={row}>
                <Icon name={icon} />
                {label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/account" className={row}>
              <Icon name="person" />
              Profile and password
            </Link>
          </li>
          <li>
            <ThemeButton className={`${row} w-full`} />
          </li>
          <li>
            <button type="button" onClick={signOut} className={`${row} w-full`}>
              <Icon name="signout" />
              Sign out
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
}
