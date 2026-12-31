'use client';

import { createContext, type ReactNode, use, useEffect, useMemo, useState } from 'react';
import { api } from '@/api/browser';
import { messageOf } from '@/api/client';
import type { BasketItem, Destination } from '@/api/endpoints';
import type { Quote, Way } from '@/api/schemas';
import type { Area } from '@/features/area/place';
import { chosenWay } from '@/lib/ways';
import { type CheckedLine, checkLines } from './check';
import { type BasketLine, countOf, maxPerLine, type PlannedMeal, useBasket } from './store';

type Checked = { quote: Quote; lines: CheckedLine[]; way: Way | undefined };

type BasketState = {
  /** What is in the basket, never more of a product than this visitor may buy. */
  lines: BasketLine[];
  orderKey: string;
  /** The dishes that some of the food is for. */
  meals: PlannedMeal[];
  count: number;
  /** The most of one product. */
  limit: number;
  checked: Checked | null;
  /** True while the numbers on the screen belong to an older basket. */
  isChecking: boolean;
  problem: string | null;
  checkAgain: () => void;
  area: Area | null;
  /** The checkout can send one order to another place than the usual one. */
  setDestination: (to: Destination | null) => void;
  chooseWay: (id: string) => void;
  /** Tells a screen reader what changed. Everybody else sees it on the button and in the header. */
  say: (news: string) => void;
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

/** `round` makes the same basket a new question, and until its answer comes nobody can order at the old price. */
type Question = { items: BasketItem[]; to: Destination | undefined; round: number };
type Props = { area: Area | null; isBusiness: boolean; children: ReactNode };

/** Asks the back end what the basket costs today, once, for the header, the side sheet and the checkout. */
export function BasketProvider({ area, isBusiness, children }: Props) {
  const stored = useBasket();
  const limit = maxPerLine(isBusiness);
  const [other, setDestination] = useState<Destination | null>(null);
  const [answer, setAnswer] = useState<{ for: Question; quote?: Quote; problem?: string } | null>(null);
  const [wanted, chooseWay] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [isOpen, setOpen] = useState(false);
  const [news, say] = useState('');

  const lines = useMemo(
    () => stored.lines.map((line) => ({ ...line, quantity: Math.min(line.quantity, limit) })),
    [stored.lines, limit],
  );
  // As text, because the server sends a new object with every page.
  const toKey = JSON.stringify(other ?? area?.to ?? null);
  const question = useMemo<Question>(
    () => ({
      items: lines.map(({ productId, quantity }) => ({ productId, quantity })),
      to: (JSON.parse(toKey) as Destination | null) ?? undefined,
      round,
    }),
    [lines, toKey, round],
  );

  useEffect(() => {
    if (question.items.length === 0) return;
    let isCurrent = true;
    const timer = setTimeout(async () => {
      const result = await api.quote(question.items, question.to).then(
        (quote) => ({ for: question, quote }),
        (error: unknown) => ({ for: question, problem: messageOf(error) }),
      );
      // A slow answer for an older basket must not overwrite a newer one.
      if (isCurrent) setAnswer(result);
    }, PAUSE_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [question]);

  const state = useMemo<BasketState>(() => {
    const isEmpty = lines.length === 0;
    const quote = answer?.quote;
    return {
      lines,
      orderKey: stored.orderKey,
      meals: stored.meals,
      count: countOf(lines),
      limit,
      checked:
        isEmpty || !quote ? null : { quote, lines: checkLines(lines, quote), way: chosenWay(quote, wanted) },
      isChecking: !isEmpty && answer?.for !== question,
      problem: (!isEmpty && answer?.problem) || null,
      checkAgain: () => setRound((value) => value + 1),
      area,
      setDestination,
      chooseWay,
      say,
      isOpen,
      setOpen,
    };
  }, [lines, stored.orderKey, stored.meals, limit, answer, wanted, question, area, isOpen]);

  return (
    <BasketContext value={state}>
      {children}
      <p role="status" className="sr-only">
        {news}
      </p>
    </BasketContext>
  );
}
