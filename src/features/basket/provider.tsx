'use client';

import { createContext, type ReactNode, use, useEffect, useMemo, useState } from 'react';
import { api } from '@/api/browser';
import { messageOf } from '@/api/client';
import type { Quote } from '@/api/endpoints';
import { type CheckedLine, checkLines } from './check';
import { countOf, useBasket } from './store';

type Checked = { quote: Quote; lines: CheckedLine[] };

type BasketState = {
  count: number;
  checked: Checked | null;
  /** True while the numbers on the screen belong to an older basket. */
  isChecking: boolean;
  problem: string | null;
  checkAgain: () => void;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
};

const BasketContext = createContext<BasketState | null>(null);

export function useBasketState() {
  const state = use(BasketContext);
  if (!state) throw new Error('useBasketState needs a BasketProvider above it');
  return state;
}

const PAUSE_MS = 200;

/** Asks the back end what the basket costs today, once, for the header, the side sheet and the checkout. */
export function BasketProvider({ children }: { children: ReactNode }) {
  const { lines } = useBasket();
  const [answer, setAnswer] = useState<{ for: typeof lines; quote?: Quote; problem?: string } | null>(null);
  const [round, setRound] = useState(0);
  const [isOpen, setOpen] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new `round` asks for the same lines again
  useEffect(() => {
    if (lines.length === 0) return;
    let isCurrent = true;
    const timer = setTimeout(async () => {
      const items = lines.map(({ productId, quantity }) => ({ productId, quantity }));
      const result = await api.quote(items).then(
        (quote) => ({ for: lines, quote }),
        (error: unknown) => ({ for: lines, problem: messageOf(error) }),
      );
      // A slow answer for an older basket must not overwrite a newer one.
      if (isCurrent) setAnswer(result);
    }, PAUSE_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [lines, round]);

  const state = useMemo<BasketState>(() => {
    const quote = answer?.quote;
    return {
      count: countOf(lines),
      checked: lines.length > 0 && quote ? { quote, lines: checkLines(lines, quote) } : null,
      isChecking: lines.length > 0 && answer?.for !== lines,
      problem: (lines.length > 0 && answer?.problem) || null,
      checkAgain: () => setRound((value) => value + 1),
      isOpen,
      setOpen,
    };
  }, [lines, answer, isOpen]);

  return <BasketContext value={state}>{children}</BasketContext>;
}
