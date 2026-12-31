'use client';

import { type FocusEvent, type FormEvent, useEffect, useRef } from 'react';

/** Something made of several parts, such as a day with its calendar, says its name on the box around them. */
const nameOf = (part: Element) =>
  part.closest<HTMLElement>('[data-field]')?.dataset.field ?? part.getAttribute('name') ?? '';

const isInSameBox = (part: Element, next: EventTarget | null) => {
  const box = part.closest('[data-field]');
  return box !== null && next instanceof Node && box.contains(next);
};

/**
 * Tells when somebody has changed a field and leaves it. A field that was only passed on the way stays quiet.
 * A message moves what is below it, so it waits until a pressed button is released: else the click would miss.
 */
export function useLeave(onLeave: (name: string) => void) {
  const changed = useRef(new Set<string>());
  const isPressed = useRef(false);

  useEffect(() => {
    const press = () => {
      isPressed.current = true;
    };
    const release = () => {
      isPressed.current = false;
    };
    document.addEventListener('pointerdown', press, true);
    for (const name of ['pointerup', 'pointercancel']) document.addEventListener(name, release, true);
    return () => {
      document.removeEventListener('pointerdown', press, true);
      for (const name of ['pointerup', 'pointercancel']) document.removeEventListener(name, release, true);
    };
  }, []);

  const leave = (name: string) => {
    // What was sent in the meantime has been checked already.
    const check = () => changed.current.delete(name) && onLeave(name);
    if (isPressed.current) document.addEventListener('pointerup', () => setTimeout(check), { once: true });
    else check();
  };
  return {
    /** Everything was checked, so nothing counts as changed any more. */
    forget: () => changed.current.clear(),
    onInput: ({ target }: FormEvent<HTMLFormElement>) => {
      const part = target as HTMLInputElement;
      changed.current.add(nameOf(part));
      // It was chosen, for example in a calendar. There is nothing left to type.
      if (part.type === 'hidden') leave(nameOf(part));
    },
    onBlur: ({ target, relatedTarget }: FocusEvent<HTMLFormElement>) => {
      if (!isInSameBox(target, relatedTarget)) leave(nameOf(target));
    },
  };
}
