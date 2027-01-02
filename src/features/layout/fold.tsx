'use client';

import { type ReactNode, useEffect, useRef } from 'react';

/** A finger is never quite still. Smaller moves than this are not a wish to scroll. */
const TREMBLE_PX = 8;

/** Marks the header while somebody scrolls down, so the style sheet can fold it on a small screen. */
export function FoldingHeader({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const header = ref.current;
      const change = window.scrollY - last;
      if (!header || Math.abs(change) < TREMBLE_PX) return;
      last = window.scrollY;
      // Near the top there is nothing to win, and folding would uncover an empty strip.
      header.toggleAttribute('data-folded', change > 0 && last > header.offsetHeight);
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header data-testid="site-header" id="site-header" ref={ref} className="site-header">
      {children}
    </header>
  );
}
