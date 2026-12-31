'use client';

import { useEffect, useState } from 'react';
import { api } from '@/api/browser';
import { messageOf } from '@/api/client';
import type { Meal, MenuBasket, Nutrition, Recipe } from '@/api/schemas';
import { sumOf } from '@/lib/amounts';
import type { Menu } from './store';

type Answer = {
  for: string;
  needs?: MenuBasket;
  /** With the food that each dish needs. */
  recipes?: Recipe[];
  perPerson?: Nutrition;
  problem?: string;
};
export type Needs = Partial<Omit<Answer, 'for'>> & { isOld: boolean };

/** Asks what the whole menu needs. Answers for an older menu are thrown away. */
export function useNeeds({ recipeIds, people, portion }: Menu, shelf: string | null): Needs {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [isBusy, setBusy] = useState(false);
  const key = JSON.stringify({ meals: recipeIds.map((recipeId) => ({ recipeId, people, portion })), shelf });
  const isEmpty = recipeIds.length === 0;
  useEffect(() => {
    if (isEmpty) return;
    let isCurrent = true;
    const { meals, shelf: at } = JSON.parse(key) as { meals: Meal[]; shelf: string | null };
    setBusy(true);
    Promise.all([
      api.menuBasket(meals, at),
      Promise.all(meals.map(({ recipeId, ...servings }) => api.recipe(recipeId, servings))),
    ])
      .then(([needs, recipes]) => ({
        needs,
        recipes,
        perPerson: sumOf(recipes.map(({ nutrition }) => nutrition)),
      }))
      .catch((error: unknown) => ({ problem: messageOf(error) }))
      .then((found) => {
        if (!isCurrent) return;
        setAnswer({ for: key, ...found });
        setBusy(false);
      });
    return () => {
      isCurrent = false;
    };
  }, [key, isEmpty]);
  return { ...(isEmpty ? null : answer), isOld: isBusy || answer?.for !== key };
}
