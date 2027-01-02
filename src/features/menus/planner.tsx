'use client';

import type { ReactNode } from 'react';
import { MEALS, type RecipeInList } from '@/api/schemas';
import { MEAL_NAMES } from '@/lib/amounts';
import { formatMoney } from '@/lib/money';
import { chooseFrom, totalOf } from './choice';
import { DishCard } from './dish-card';
import { MenuPanel } from './menu-panel';
import type { Keeping } from './save-menu';
import { ServingsField } from './servings';
import { changeMenu, useMenu } from './store';
import { useNeeds } from './use-needs';

type Props = {
  dishes: RecipeInList[];
  isVegetarian: boolean;
  shelf: string | null;
  keeping: Keeping;
  filter: ReactNode;
};

/** Three rows of dishes, and beside them the menu that grows from them. */
export function Planner({ dishes, isVegetarian, shelf, keeping, filter }: Props) {
  const menu = useMenu();
  const chosen = dishes.filter(({ id }) => menu.recipeIds.includes(id));
  const found = useNeeds(menu, shelf);
  const choices = chooseFrom(found.needs?.items ?? [], found.recipes ?? [], menu.leftOut);
  const query = `?people=${menu.people}&portion=${menu.portion}`;
  return (
    <>
      <ServingsField people={menu.people} portion={menu.portion} onChange={changeMenu}>
        {filter}
      </ServingsField>
      <div className="mt-9 grid items-start gap-x-10 gap-y-12 lg:grid-cols-[1fr_22rem] xl:grid-cols-[1fr_25rem]">
        <div className="grid gap-12">
          {MEALS.map((meal) => {
            const row = dishes.filter((dish) => dish.meal === meal && (!isVegetarian || dish.vegetarian));
            if (row.length === 0) return null;
            return (
              <section data-testid={`${meal}-section`} key={meal} aria-labelledby={meal}>
                <h2 id={meal} className="mb-4 text-title">
                  {MEAL_NAMES[meal]}
                </h2>
                <ul
                  data-testid="dish-list"
                  className="grid gap-x-5 gap-y-9 min-[26rem]:grid-cols-2 xl:grid-cols-4"
                >
                  {row.map((dish) => (
                    <li data-testid="dish-item" data-id={dish.id} key={dish.id}>
                      <DishCard dish={dish} query={query} eager={meal === 'breakfast'} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          {chosen.length > 0 && (
            <a
              data-testid="to-your-menu"
              href="#your-menu"
              className="btn btn-filled state to-menu lg:hidden"
            >
              Your menu, {chosen.length} {chosen.length === 1 ? 'dish' : 'dishes'}
              {choices.length > 0 && <span className="tabular-nums">{formatMoney(totalOf(choices))}</span>}
            </a>
          )}
        </div>
        <MenuPanel
          menu={menu}
          dishes={chosen}
          shelf={shelf}
          keeping={keeping}
          found={found}
          choices={choices}
        />
      </div>
    </>
  );
}
