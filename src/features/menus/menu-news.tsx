'use client';

import Link from 'next/link';
import { useBasket } from '@/features/basket/store';
import { useMenu } from './store';

/** On the page of one dish: a menu is only a plan, and the way on to the basket is here. */
export function MenuNews({ id }: { id: string }) {
  const isOnMenu = useMenu().recipeIds.includes(id);
  const isInBasket = useBasket().meals.some(({ recipeId }) => recipeId === id);
  return (
    <p role="status" className="mt-3 min-h-[1.5em] text-ink-soft print:hidden">
      {isOnMenu && (
        <>
          {isInBasket ? 'The food for it is in your basket.' : 'Nothing for it is in your basket yet.'}{' '}
          <Link
            data-testid="see-menu"
            href="/menus#your-menu"
            className="font-semibold text-primary underline"
          >
            See your menu
          </Link>
        </>
      )}
    </p>
  );
}
