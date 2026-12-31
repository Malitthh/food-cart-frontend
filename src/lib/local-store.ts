import { useSyncExternalStore } from 'react';

/**
 * A value that lives in this browser and is the same in every open tab.
 * `parse` checks it: anybody can edit the browser's storage, so it is input like any other.
 */
export function createLocalStore<T>(key: string, parse: (text: string | null) => T) {
  const empty = parse(null);
  const listeners = new Set<() => void>();
  let current: T | undefined;

  const get = () => {
    current ??= parse(localStorage.getItem(key));
    return current;
  };
  const announce = () => {
    for (const listener of listeners) listener();
  };
  const onOtherTab = (event: StorageEvent) => {
    if (event.key !== key && event.key !== null) return;
    current = undefined;
    announce();
  };
  const subscribe = (listener: () => void) => {
    if (listeners.size === 0) window.addEventListener('storage', onOtherTab);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) window.removeEventListener('storage', onOtherTab);
    };
  };

  return {
    get,
    set(value: T) {
      current = value;
      localStorage.setItem(key, JSON.stringify(value));
      announce();
    },
    /** Leaves nothing behind in the browser, not even an empty value. */
    clear() {
      current = empty;
      localStorage.removeItem(key);
      announce();
    },
    use: () => useSyncExternalStore(subscribe, get, () => empty),
  };
}
