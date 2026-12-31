'use client';

import { useRouter } from 'next/navigation';
import { useOptimistic, useTransition } from 'react';
import type { Portion } from '@/api/schemas';
import { ServingsField } from './servings';
import { changeMenu } from './store';

type Props = { people: number; portion: Portion };

/** The address holds the choice, so a printed or shared recipe has the right amounts. The menu follows along. */
export function RecipeServings(servings: Props) {
  const router = useRouter();
  const [, start] = useTransition();
  const [shown, show] = useOptimistic(servings);
  return (
    <ServingsField
      {...shown}
      onChange={(change) =>
        start(() => {
          const next = { ...shown, ...change };
          show(next);
          changeMenu(change);
          router.replace(`?people=${next.people}&portion=${next.portion}`, { scroll: false });
        })
      }
    />
  );
}
