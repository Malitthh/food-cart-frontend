'use client';

import { useCallback, useRef } from 'react';

/** Sends things that change the same row one after the other. A slow first answer cannot undo a quick second. */
export function useInTurn() {
  const last = useRef<Promise<unknown>>(Promise.resolve());
  return useCallback(<T>(work: () => Promise<T>): Promise<T> => {
    const next = last.current.then(work, work);
    last.current = next.catch(() => {});
    return next;
  }, []);
}
