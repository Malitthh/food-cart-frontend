import { useEffect, useState } from 'react';
import { api } from '@/api/browser';
import type { Product } from '@/api/schemas';

const PAUSE_MS = 200;
const SHORTEST = 2;
const MOST = 5;

const NONE: Product[] = [];

/** Products that fit what is typed so far. While a new answer is on its way, the last one stays. */
export function useSuggestions(typed: string): Product[] {
  const [found, setFound] = useState(NONE);
  const wanted = typed.trim();
  const isLongEnough = wanted.length >= SHORTEST;

  useEffect(() => {
    if (!isLongEnough) return setFound(NONE);
    let isCurrent = true;
    const timer = setTimeout(async () => {
      const products = await api.products({ q: wanted, pageSize: MOST }).then(
        (page) => page.data,
        // Suggestions are a help. Without them Enter still opens the full list.
        () => NONE,
      );
      if (isCurrent) setFound(products);
    }, PAUSE_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [wanted, isLongEnough]);

  return found;
}
