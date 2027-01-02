'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/api/browser';
import type { Notices } from '@/api/platform-schemas';
import type { Role } from '@/api/schemas';
import { Icon } from '@/ui/icon';
import { useToast } from '@/ui/toast';
import { useDismiss } from '@/ui/use-dismiss';
import { NewsPanel } from './news-panel';
import { wordsOf } from './words';

const ASK_EVERY_MS = 30_000;
const NONE: Notices = { unread: 0, items: [] };

/** Asks for news while somebody looks at the page. Something new is said once, and the page is drawn again. */
function useNotices(role: Role) {
  const [notices, setNotices] = useState(NONE);
  /** When the last thing we know of happened. Older news that moves up into the list is not new. */
  const last = useRef<string | null>(null);
  const router = useRouter();
  const toast = useToast();

  const ask = useCallback(async () => {
    if (document.visibilityState !== 'visible') return;
    // No answer now is no problem. The next question comes soon.
    const now = await api.notices().catch(() => null);
    if (!now) return;
    setNotices(now);
    const [newest] = now.items;
    const before = last.current;
    last.current = newest && newest.at > (before ?? '') ? newest.at : (before ?? '');
    const isNews = before !== null && newest && !newest.read && newest.at > before;
    if (!isNews) return;
    toast(wordsOf(newest, role).title);
    router.refresh();
  }, [role, router, toast]);

  useEffect(() => {
    ask();
    const timer = setInterval(ask, ASK_EVERY_MS);
    document.addEventListener('visibilitychange', ask);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', ask);
    };
  }, [ask]);

  /** They go at once. The next answer puts back what the back end could not take away. */
  const clear = (ids: string[], older: boolean) => {
    setNotices(({ items }) => {
      const left = items.filter(({ id }) => !ids.includes(id));
      return { items: left, unread: left.filter(({ read }) => !read).length };
    });
    api
      .clearNotices(ids, older)
      .catch(() => toast('This did not work. Please try again.', true))
      .then(ask);
  };

  return { notices, ask, clear };
}

/** The bell beside the account: what happened since the last visit, the newest first. */
export function Bell({ role }: { role: Role }) {
  const { notices, ask, clear } = useNotices(role);
  const [isOpen, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const { unread, items } = notices;

  /** What was on the screen counts as read, but only once the list closes: else the dots would go at once. */
  const close = () => {
    setOpen(false);
    const ids = items.filter(({ read }) => !read).map(({ id }) => id);
    if (ids.length > 0)
      api
        .readNotices(ids)
        .then(ask)
        .catch(() => {});
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new page closes the list
  useEffect(() => setOpen(false), [path]);
  useDismiss(ref, isOpen, close);

  return (
    <div ref={ref} className="relative">
      <button
        data-testid="news-button"
        id="news-button"
        type="button"
        aria-expanded={isOpen}
        aria-controls="news"
        aria-label={unread > 0 ? `News, ${unread} unread` : 'News'}
        onClick={() => (isOpen ? close() : setOpen(true))}
        className="icon-btn state relative"
      >
        <Icon name="bell" size={24} />
        {unread > 0 && (
          <span aria-hidden="true" data-testid="news-count" className="bell-count">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      <NewsPanel items={items} role={role} isOpen={isOpen} onFollow={close} onClear={clear} />
    </div>
  );
}
