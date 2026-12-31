import { flushSync } from 'react-dom';
import { isCalm } from './motion';

/** Lets rows with a `view-transition-name` slide to their new place. Without that feature they just jump there. */
export function changeSmoothly(change: () => void) {
  if (isCalm() || typeof document.startViewTransition !== 'function') return change();
  document.startViewTransition(() => flushSync(change));
}
