'use client';

import { Icon } from '@/ui/icon';
import { THEME_KEY } from './first-paint';

/** Until somebody chooses, the page looks like the device. */
function isDark() {
  const chosen = document.documentElement.dataset.theme;
  return chosen ? chosen === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
}

function change() {
  const theme = isDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_KEY, theme);
}

/**
 * Moon in the light, sun in the dark. The server does not know which one it is, so both are here and the style
 * sheet shows the right one. The words are the name of the button and its tooltip.
 */
export function ThemeButton() {
  return (
    <button data-testid="theme-button" type="button" onClick={change} className="theme-button state">
      <span className="when-light">
        <Icon name="moon" size={24} />
        <span className="tooltip">Switch to dark mode</span>
      </span>
      <span className="when-dark">
        <Icon name="sun" size={24} />
        <span className="tooltip">Switch to light mode</span>
      </span>
    </button>
  );
}
