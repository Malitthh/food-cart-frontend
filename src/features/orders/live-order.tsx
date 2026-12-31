'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { api } from '@/api/browser';
import type { Order } from '@/api/schemas';
import { WORDS } from './steps';

const ASK_EVERY_MS = 15_000;
const FINISHED = ['delivered', 'cancelled'];

/** Asks for news while somebody looks at the page. When there is news, the whole page is drawn again. */
export function LiveOrder({ id, status, trip }: Pick<Order, 'id' | 'status' | 'trip'>) {
  const router = useRouter();
  const [news, setNews] = useState('');
  const known = useRef(status);
  const before = trip?.stopsBefore;

  useEffect(() => {
    if (known.current !== status) setNews(WORDS[status].title);
    known.current = status;
    if (FINISHED.includes(status)) return;

    const ask = async () => {
      if (document.visibilityState !== 'visible') return;
      // No answer now is no problem. The next question comes soon.
      const now = await api.order(id).catch(() => null);
      if (now && (now.status !== status || now.trip?.stopsBefore !== before)) router.refresh();
    };
    const timer = setInterval(ask, ASK_EVERY_MS);
    document.addEventListener('visibilitychange', ask);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', ask);
    };
  }, [id, status, before, router]);

  return (
    <p role="status" className="sr-only">
      {news}
    </p>
  );
}
