'use client';

import Link from 'next/link';
import type { RecipeInList } from '@/api/schemas';
import { kcalText } from '@/lib/amounts';
import { formatMoney } from '@/lib/money';
import { Icon } from '@/ui/icon';
import { Photo } from '@/ui/photo';
import { toggleDish, useMenu } from './store';

/** In a list of dishes the button also says which one it is: "Add to menu, pumpkin soup". */
export function DishButton({ dish, large }: { dish: Pick<RecipeInList, 'id' | 'name'>; large?: boolean }) {
  const isIn = useMenu().recipeIds.includes(dish.id);
  const text = isIn ? 'On your menu' : 'Add to menu';
  return (
    <button
      data-testid="dish-button"
      type="button"
      aria-pressed={isIn}
      aria-label={large ? undefined : `${text}, ${dish.name}`}
      onClick={() => toggleDish(dish.id)}
      className={`btn state ${isIn ? 'btn-soft' : 'btn-filled'} ${large ? '' : 'btn-small'}`}
    >
      <Icon name={isIn ? 'check' : 'add'} size={20} />
      {text}
    </button>
  );
}

export function DishCard({
  dish,
  query = '',
  eager,
}: {
  dish: RecipeInList;
  query?: string;
  eager?: boolean;
}) {
  const { id, name, image, minutes, summary, vegetarian, kcal, costCents } = dish;
  return (
    <article data-testid="dish-card" data-id={id} className="dish-card relative flex h-full flex-col">
      <Photo
        image={image}
        shape="dish"
        eager={eager}
        sizes="(min-width: 1280px) 20vw, (min-width: 640px) 30vw, 90vw"
        className="w-full rounded-lg"
      />
      <h3 className="mt-3 font-text text-lg leading-snug font-semibold">
        <Link data-testid="dish-link" href={`/menus/${id}${query}`} className="cover-link">
          {name}
        </Link>
      </h3>
      <p className="mt-0.5 text-[0.9375rem] text-ink-soft">{summary}</p>
      <p className="mt-1.5 mb-3 text-[0.9375rem] tabular-nums">
        {[`${minutes} min`, kcalText(kcal), vegetarian && 'vegetarian'].filter(Boolean).join(', ')}
        {costCents !== null && <span className="block">About {formatMoney(costCents)} a plate</span>}
      </p>
      <div className="relative z-10 mt-auto w-fit">
        <DishButton dish={dish} />
      </div>
    </article>
  );
}
