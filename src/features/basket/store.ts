import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'shop.basket';
export const MAX_QUANTITY = 50;

/** `seenCents` is the price the customer saw. Comparing it with today's price lets us say that it changed. */
export type BasketLine = { productId: string; quantity: number; seenCents: number };

/** `orderKey` names one try to buy exactly these lines, so a double click or a lost answer never buys twice. */
export type Basket = { lines: BasketLine[]; orderKey: string };

const EMPTY: Basket = { lines: [], orderKey: '' };

// randomUUID needs https, and a phone on the same wifi opens the dev server without it.
const newKey = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16)).join('');

const isLine = (line: Partial<BasketLine> | null): line is BasketLine =>
  typeof line?.productId === 'string' &&
  Number.isInteger(line.quantity) &&
  Number.isInteger(line.seenCents) &&
  Number(line.quantity) > 0;

/** Anybody can edit the browser's storage, so what comes out is checked like any other input. */
export function readBasket(text: string | null): Basket {
  try {
    const { lines, orderKey } = JSON.parse(text ?? '') as Partial<Basket>;
    if (!Array.isArray(lines) || typeof orderKey !== 'string') return EMPTY;
    return { lines: lines.filter(isLine), orderKey };
  } catch {
    return EMPTY;
  }
}

export function withQuantity(lines: BasketLine[], productId: string, quantity: number, seenCents: number) {
  const allowed = Math.min(quantity, MAX_QUANTITY);
  if (allowed <= 0) return lines.filter((line) => line.productId !== productId);
  if (!lines.some((line) => line.productId === productId)) {
    return [...lines, { productId, quantity: allowed, seenCents }];
  }
  return lines.map((line) =>
    line.productId === productId ? { ...line, quantity: allowed, seenCents } : line,
  );
}

let current: Basket | undefined;
const listeners = new Set<() => void>();

const load = () => {
  current ??= readBasket(localStorage.getItem(STORAGE_KEY));
  return current;
};

const announce = () => {
  for (const listener of listeners) listener();
};

function save(lines: BasketLine[]) {
  current = { lines, orderKey: newKey() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  announce();
}

function onOtherTab(event: StorageEvent) {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  current = undefined;
  announce();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener('storage', onOtherTab);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', onOtherTab);
  };
}

/** The basket lives in this browser. It holds ids and quantities; names and prices always come from the back end. */
export const basket = {
  set: (productId: string, quantity: number, seenCents: number) =>
    save(withQuantity(load().lines, productId, quantity, seenCents)),
  add: (more: BasketLine[]) =>
    save(
      more.reduce(
        (lines, line) => withQuantity(lines, line.productId, line.quantity, line.seenCents),
        load().lines,
      ),
    ),
  empty: () => save([]),
};

export const useBasket = () => useSyncExternalStore(subscribe, load, () => EMPTY);
export const countOf = (lines: BasketLine[]) => lines.reduce((sum, line) => sum + line.quantity, 0);
