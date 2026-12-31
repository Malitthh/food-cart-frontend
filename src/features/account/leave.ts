import { basket } from '@/features/basket/store';
import { forgetMenu } from '@/features/menus/store';

/**
 * After signing out or closing the account, the next person at this computer finds nothing of the last one.
 * A full page load, and not a step of the router, also empties what the open page had in memory.
 */
export async function leave() {
  basket.forget();
  forgetMenu();
  await fetch('/leave', { method: 'POST' }).catch(() => undefined);
  window.location.replace('/');
}
