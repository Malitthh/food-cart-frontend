import { useEffect, useState } from 'react';

const PAUSE_MS = 200;
const SHORTEST = 2;
const NONE: never[] = [];

/**
 * Asks the back end while somebody types, but not for every letter. While a new answer is on its way, the last one
 * stays. `ask` must keep its identity between two renders.
 */
export function useAnswers<T>(typed: string, ask: (text: string) => Promise<T[]>): T[] {
  const [found, setFound] = useState<T[]>(NONE);
  const wanted = typed.trim();
  const isLongEnough = wanted.length >= SHORTEST;

  useEffect(() => {
    if (!isLongEnough) return setFound(NONE);
    let isCurrent = true;
    const timer = setTimeout(async () => {
      // Suggestions are a help. Without them the field still works as a field.
      const answers = await ask(wanted).catch(() => NONE);
      if (isCurrent) setFound(answers);
    }, PAUSE_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [wanted, isLongEnough, ask]);

  return found;
}
