'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/api/browser';
import { messageOf } from '@/api/client';
import type { Meal, MenuBasket, Nutrition, RecipeInList } from '@/api/schemas';
import { amountText, energyText, kcalText, peopleText, sumOf } from '@/lib/amounts';
import { formatMoney } from '@/lib/money';
import { Button, IconButton } from '@/ui/button';
import { Notice } from '@/ui/notice';
import { NutritionTable } from '@/ui/nutrition-table';
import { Photo } from '@/ui/photo';
import { EatingOut } from './eating-out';
import { putMenuInBasket } from './put-in-basket';
import { type Menu, toggleDish } from './store';

type Answer = { for: string; needs?: MenuBasket; perPerson?: Nutrition; problem?: string };

/** Asks what the whole menu needs. Answers for an older menu are thrown away. */
function useNeeds({ recipeIds, people, portion }: Menu, shelf: string | null) {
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
      ...meals.map(({ recipeId, ...servings }) => api.recipe(recipeId, servings)),
    ])
      .then(([needs, ...recipes]) => ({
        needs,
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

function Needs({ needs, isOld }: { needs: MenuBasket; isOld: boolean }) {
  return (
    <div aria-busy={isOld || undefined} className={isOld ? 'grid gap-5 opacity-60' : 'grid gap-5'}>
      <section aria-labelledby="menu-products">
        <h3 id="menu-products" className="font-bold">
          We bring
        </h3>
        <ul className="mt-1 divide-y divide-line">
          {needs.items.map(({ product, quantity, left, unit }) => (
            <li key={product.id} className="flex items-center gap-3 py-2.5">
              <Photo
                image={product.image}
                photoId={product.photoId}
                category={product.category}
                sizes="48px"
                className="size-12 rounded-sm"
              />
              <p className="flex-1 leading-snug">
                <span className="font-semibold">
                  {quantity} × {product.name}
                </span>
                , {product.unit}
                {left > 0 && (
                  <span className="block text-[0.9375rem] text-ink-soft">
                    {amountText(left, unit)} left over
                  </span>
                )}
              </p>
              <p className="font-semibold tabular-nums">{formatMoney(product.priceCents * quantity)}</p>
            </li>
          ))}
        </ul>
      </section>
      {needs.missing.length > 0 && (
        <Notice kind="info">
          We cannot bring today: {needs.missing.map(({ name }) => name.toLowerCase()).join(', ')}.
        </Notice>
      )}
      {needs.atHome.length > 0 && (
        <section aria-labelledby="menu-home">
          <h3 id="menu-home" className="font-bold">
            You also need
          </h3>
          <ul className="mt-1 text-[0.9375rem]">
            {needs.atHome.map(({ food, name, amount, unit }) => (
              <li key={food}>
                {name}, {amountText(amount, unit)}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

type Props = { menu: Menu; dishes: RecipeInList[]; shelf: string | null };

/** The chosen dishes and everything they need. It asks nothing: one button, and the food is in the basket. */
export function MenuPanel({ menu, dishes, shelf }: Props) {
  const { needs, perPerson, problem, isOld } = useNeeds(menu, shelf);
  const [news, setNews] = useState<{ text: string; isBad: boolean } | null>(null);
  const [isSending, setSending] = useState(false);
  const { people, portion } = menu;

  const put = async () => {
    setSending(true);
    const meals = dishes.map(({ id, name }) => ({ recipeId: id, name, people, portion }));
    const text = await putMenuInBasket(meals, shelf).then(
      (done) => ({ text: done, isBad: false }),
      (error: unknown) => ({ text: messageOf(error), isBad: true }),
    );
    setNews(text);
    setSending(false);
  };

  return (
    <section id="your-menu" aria-labelledby="menu-title" className="menu-side below-head">
      <h2 id="menu-title" className="mb-4 text-title">
        Your menu
      </h2>
      <div className="menu-panel">
        {dishes.length === 0 ? (
          <p className="text-ink-soft">
            Choose a dish. We find the food for it, and tell you what you need from your own kitchen.
          </p>
        ) : (
          <>
            <div className="menu-scroll scroll-box">
              <ul>
                {dishes.map((dish) => (
                  <li key={dish.id} className="flex items-center justify-between gap-2">
                    <Link
                      href={`/menus/${dish.id}?people=${people}&portion=${portion}`}
                      className="font-semibold hover:underline"
                    >
                      {dish.name}
                    </Link>
                    <IconButton
                      icon="close"
                      label={`Take ${dish.name} off the menu`}
                      onClick={() => toggleDish(dish.id)}
                    />
                  </li>
                ))}
              </ul>
              {perPerson && (
                <details className="border-t border-line pt-3">
                  <summary className="font-semibold">
                    Per person: {kcalText(perPerson.kcal) ?? energyText(perPerson)}
                  </summary>
                  <div className="mt-3">
                    <NutritionTable nutrition={perPerson} title="All dishes together" per="per person" />
                  </div>
                </details>
              )}
              {problem && <Notice>{problem}</Notice>}
              {needs && <Needs needs={needs} isOld={isOld} />}
              {needs && !isOld && <EatingOut needs={needs} dishes={dishes} />}
            </div>
            <div className="mt-4 grid gap-3 border-t border-line pt-4 empty:hidden">
              {needs && needs.items.length > 0 && (
                <>
                  <p className="flex justify-between text-heading font-bold tabular-nums">
                    <span>Food for {peopleText(people)}</span>
                    <span>{formatMoney(needs.goodsCents)}</span>
                  </p>
                  <Button busy={isSending} disabled={isOld} onClick={put}>
                    Put it in the basket
                  </Button>
                </>
              )}
              <div role="status">
                {news && !news.isBad && (
                  <p className="text-[0.9375rem]">
                    {news.text}{' '}
                    <Link href="/basket" className="font-semibold text-primary underline">
                      See the basket
                    </Link>
                  </p>
                )}
              </div>
              {news?.isBad && <Notice>{news.text}</Notice>}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
