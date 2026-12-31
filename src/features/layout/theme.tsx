'use client';

import { useSyncExternalStore } from 'react';
import { Icon, type IconName } from '@/ui/icon';
import { THEME_KEY } from './first-paint';

const NEXT = { auto: 'light', light: 'dark', dark: 'auto' } as const;
type Theme = keyof typeof NEXT;

const LOOK: Record<Theme, { icon: IconName; label: string }> = {
  auto: { icon: 'auto', label: 'Colours: like your device' },
  light: { icon: 'sun', label: 'Colours: light' },
  dark: { icon: 'moon', label: 'Colours: dark' },
};

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const read = (): Theme => {
  const saved = document.documentElement.dataset.theme;
  return saved === 'light' || saved === 'dark' ? saved : 'auto';
};

function choose(theme: Theme) {
  if (theme === 'auto') {
    delete document.documentElement.dataset.theme;
    localStorage.removeItem(THEME_KEY);
  } else {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }
  for (const listener of listeners) listener();
}

/** One button with the state in words. Each press goes to the next of the three. */
export function ThemeButton({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, read, () => 'auto' as const);
  const { icon, label } = LOOK[theme];
  return (
    <button type="button" className={className} onClick={() => choose(NEXT[theme])}>
      <Icon name={icon} />
      {label}
    </button>
  );
}
