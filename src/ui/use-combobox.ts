import { type KeyboardEvent, useState } from 'react';
import { cx } from '@/lib/cx';

type Settings = {
  /** The id of the list. The options get theirs from it. */
  id: string;
  size: number;
  onChoose: (index: number) => void;
  /** For a field where only an entry of the list is a valid answer. */
  enterTakesFirst?: boolean;
};

/** A field with a list below it. The focus stays in the field, and the arrow keys walk through the list. */
export function useCombobox({ id, size, onChoose, enterTakesFirst = false }: Settings) {
  const [isWanted, setWanted] = useState(false);
  const [active, setActive] = useState(-1);
  const isOpen = isWanted && size > 0;
  const optionId = (index: number) => `${id}-${index}`;

  const close = () => {
    setWanted(false);
    setActive(-1);
  };
  const choose = (index: number) => {
    close();
    onChoose(index);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      return close();
    }
    const chosen = active < 0 && enterTakesFirst ? 0 : active;
    if (event.key === 'Enter' && isOpen && chosen >= 0) {
      event.preventDefault();
      return choose(chosen);
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step || size === 0) return;
    event.preventDefault();
    setWanted(true);
    setActive((now) => (now < 0 && step < 0 ? size - 1 : (now + step + size) % size));
  };

  return {
    isOpen,
    close,
    /** Call it when the text changes: the list opens, and nothing in it is chosen yet. */
    onType: () => {
      setWanted(true);
      setActive(-1);
    },
    field: {
      role: 'combobox',
      autoComplete: 'off',
      'aria-expanded': isOpen,
      'aria-controls': id,
      'aria-autocomplete': 'list',
      'aria-activedescendant': isOpen && active >= 0 ? optionId(active) : undefined,
      onFocus: () => setWanted(true),
      onBlur: close,
      onKeyDown,
    } as const,
    list: { id, role: 'listbox', hidden: !isOpen },
    option: (index: number) => ({
      id: optionId(index),
      role: 'option',
      'aria-selected': index === active,
      // Keeps the focus in the field, so the list is still there when the click arrives.
      onPointerDown: (event: { preventDefault: () => void }) => event.preventDefault(),
      onClick: () => choose(index),
      className: cx(
        'flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 py-1.5',
        index === active ? 'bg-primary-soft text-on-primary-soft' : 'hover:bg-surface-low',
      ),
    }),
  };
}
