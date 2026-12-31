'use client';

import { useSyncExternalStore } from 'react';
import { IconButton } from '@/ui/button';
import type { IconName } from '@/ui/icon';
import { THEME_KEY } from './theme-script';

const NEXT = { auto: 'light', light: 'dark', dark: 'auto' } as const;
type Theme = keyof typeof NEXT;

const LOOK: Record<Theme, { icon: IconName; label: string }> = {
  auto: { icon: 'auto', label: 'Colours follow your device. Switch to light' },
  light: { icon: 'sun', label: 'Light colours. Switch to dark' },
  dark: { icon: 'moon', label: 'Dark colours. Switch to your device' },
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

export function ThemeButton() {
  const theme = useSyncExternalStore(subscribe, read, () => 'auto' as const);
  return <IconButton {...LOOK[theme]} onClick={() => choose(NEXT[theme])} />;
}
