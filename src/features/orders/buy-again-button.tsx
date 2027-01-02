'use client';

import Link from 'next/link';
import { useState } from 'react';
import { api } from '@/api/browser';
import { messageOf } from '@/api/client';
import type { Order } from '@/api/schemas';
import { basket, useBasket } from '@/features/basket/store';
import { Button } from '@/ui/button';
import { Notice } from '@/ui/notice';
import { planAgain } from './buy-again';

const products = (count: number) => `${count} ${count === 1 ? 'product is' : 'products are'}`;

type Result = { added: number; missing: string[]; problem?: string };

const kindOf = ({ problem, missing }: Result) => (problem ? 'bad' : missing.length > 0 ? 'info' : 'good');

/** Fills the basket with an old order, at the prices of today, and says what is missing. */
export function BuyAgain({ items }: Pick<Order, 'items'>) {
  const { lines } = useBasket();
  const [result, setResult] = useState<Result | null>(null);
  const [isBusy, setBusy] = useState(false);

  const buy = async () => {
    setBusy(true);
    try {
      const quote = await api.quote(items.map(({ productId, quantity }) => ({ productId, quantity })));
      const plan = planAgain(items, quote, lines);
      basket.add(plan.lines);
      setResult({ added: plan.lines.length, missing: plan.missing });
    } catch (error) {
      setResult({ added: 0, missing: [], problem: messageOf(error) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid justify-items-start gap-4">
      <Button data-testid="buy-again" look="soft" icon="again" busy={isBusy} onClick={buy}>
        Buy again
      </Button>
      {result && (
        <Notice kind={kindOf(result)}>
          {result.problem ?? (
            <>
              {result.added > 0 ? `${products(result.added)} in your basket.` : 'Nothing could be added.'}
              {result.missing.map((text) => (
                <span key={text} className="block">
                  {text}
                </span>
              ))}
              {result.added > 0 && (
                <Link
                  data-testid="to-basket"
                  href="/basket"
                  className="mt-1 block w-fit font-semibold underline"
                >
                  Look at the basket
                </Link>
              )}
            </>
          )}
        </Notice>
      )}
    </div>
  );
}
