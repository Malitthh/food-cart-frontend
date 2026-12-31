import { useEffect, useRef } from 'react';

/** For links in one row that scrolls sideways: the active one is in the middle, so it is never out of sight. */
export function useActiveInView(active: string | undefined) {
  const list = useRef<HTMLUListElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: another link is the reason to look again
  useEffect(() => {
    const row = list.current;
    const current = row?.querySelector<HTMLElement>('[aria-current]');
    if (row && current) row.scrollLeft = current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2;
  }, [active]);

  return list;
}
