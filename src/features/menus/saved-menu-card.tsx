'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/api/browser';
import { messageOf } from '@/api/client';
import type { SavedMenu } from '@/api/schemas';
import { energyText, kcalText, PORTION_NAMES, peopleText, sumOf } from '@/lib/amounts';
import { Button } from '@/ui/button';
import { Confirm } from '@/ui/confirm';
import { NutritionTable } from '@/ui/nutrition-table';
import { Photo } from '@/ui/photo';
import { useToast } from '@/ui/toast';
import { useAction } from '@/ui/use-action';
import { putMenuInBasket } from './put-in-basket';
import { forgetSaved, openMenu } from './store';

/** One saved menu: what is in it, what it gives each person, and one button that brings all of its food. */
export function SavedMenuCard({ menu, shelf }: { menu: SavedMenu; shelf: string | null }) {
  const { id, name, people, portion, dishes } = menu;
  const [isPutting, setPutting] = useState(false);
  const { run, isBusy } = useAction();
  const toast = useToast();
  const router = useRouter();
  const perPerson = sumOf(dishes.map(({ nutrition }) => nutrition));
  const isEmpty = dishes.length === 0;

  const put = async () => {
    setPutting(true);
    const meals = dishes.map((dish) => ({ recipeId: dish.id, name: dish.name, people, portion }));
    await putMenuInBasket(meals, shelf).then(
      (news) => toast(news),
      (error: unknown) => toast(messageOf(error), true),
    );
    setPutting(false);
  };
  const open = () => {
    openMenu(menu);
    router.push('/menus');
  };
  const remove = async () => {
    if (await run(() => api.deleteMenu(id), `${name} is deleted`)) forgetSaved(id);
  };

  return (
    <article
      data-testid="saved-menu"
      data-id={menu.id}
      aria-labelledby={`saved-menu-${id}`}
      className="saved-menu"
    >
      <h2 id={`saved-menu-${id}`} data-testid="saved-menu-name" className="text-heading wrap-anywhere">
        {name}
      </h2>
      <p className="mt-1 text-ink-soft">
        {peopleText(people)}, {PORTION_NAMES[portion].toLowerCase()} portion
      </p>
      <ul data-testid="saved-menu-dishes" className="my-4 grid gap-2.5">
        {dishes.map((dish) => (
          <li
            data-testid="saved-menu-dish"
            data-id={dish.id}
            key={dish.id}
            className="flex items-center gap-3"
          >
            <Photo image={dish.image} shape="dish" sizes="64px" className="w-16 rounded-sm" />
            <Link
              data-testid="saved-menu-dish-link"
              href={`/menus/${dish.id}?people=${people}&portion=${portion}`}
              className="flex-1 leading-snug font-semibold hover:underline"
            >
              {dish.name}
            </Link>
            <span className="text-[0.9375rem] whitespace-nowrap text-ink-soft tabular-nums">
              {kcalText(dish.nutrition.kcal)}
            </span>
          </li>
        ))}
      </ul>
      {isEmpty ? (
        <p className="mb-4">We do not cook these dishes any more.</p>
      ) : (
        <details data-testid="saved-menu-nutrition" className="mb-5 border-t border-line pt-3">
          <summary data-testid="saved-menu-nutrition-toggle" className="font-semibold">
            Per person: {kcalText(perPerson.kcal) ?? energyText(perPerson)}
          </summary>
          <div className="mt-3">
            <NutritionTable nutrition={perPerson} title="All dishes together" per="per person" />
          </div>
        </details>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-2">
        {!isEmpty && (
          <>
            <Button
              data-testid="saved-menu-to-basket"
              small
              busy={isPutting}
              onClick={put}
              aria-label={`Put ${name} in the basket`}
            >
              Put in the basket
            </Button>
            <Button
              data-testid="saved-menu-open"
              small
              look="line"
              onClick={open}
              aria-label={`Open ${name}`}
            >
              Open
            </Button>
          </>
        )}
        <Confirm
          testId="delete-menu"
          button="Delete"
          label={`Delete ${name}`}
          title={`Delete “${name}”?`}
          yes="Yes, delete it"
          small
          look="text"
          isBusy={isBusy}
          onYes={remove}
        >
          Your basket and your orders stay as they are.
        </Confirm>
      </div>
    </article>
  );
}
