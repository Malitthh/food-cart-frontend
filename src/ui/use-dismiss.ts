'use client';

import { type RefObject, useEffect } from 'react';

/** Closes something small that is open: with Escape, with a click beside it, or when the focus leaves it. */
export function useDismiss(ref: RefObject<HTMLElement | null>, isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return;
    const close = (event: Event) => {
      const isEscape = event instanceof KeyboardEvent && event.key === 'Escape';
      const isOutside = !(event instanceof KeyboardEvent) && !ref.current?.contains(event.target as Node);
      if (isEscape || isOutside) onClose();
      if (isEscape) ref.current?.querySelector<HTMLElement>('[aria-expanded]')?.focus();
    };
    const events = ['keydown', 'pointerdown', 'focusin'];
    for (const name of events) document.addEventListener(name, close);
    return () => {
      for (const name of events) document.removeEventListener(name, close);
    };
  });
}
