'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { messageOf } from '@/api/client';
import type { MenuBasket, RecipeInList } from '@/api/schemas';
import { useBasket } from '@/features/basket/store';
import { amountText, energyText, kcalText, leftText, peopleText } from '@/lib/amounts';
import { formatMoney } from '@/lib/money';
import { Button, ButtonLink, IconButton } from '@/ui/button';
import { Icon } from '@/ui/icon';
import { Notice } from '@/ui/notice';
import { NutritionTable } from '@/ui/nutrition-table';
import { Photo } from '@/ui/photo';
import { type Choice, foodsOf, isInBasket, totalOf } from './choice';
import { EatingOut } from './eating-out';
import { putMenuInBasket } from './put-in-basket';
import { type Keeping, SaveMenu } from './save-menu';
import { bring, type Menu, toggleDish } from './store';
import type { Needs } from './use-needs';

const productsText = (count: number) => `${count} ${count === 1 ? 'product' : 'products'}`;

type ProductProps = { choice: Choice; onChange: (isIn: boolean) => void };

/** Ticked, it comes along. The whole row is the label, so there is one large target. */
function Product({ choice, onChange }: ProductProps) {
  const { product, quantity, needed, left, unit: measure, isIn } = choice;
  const rest = isIn ? leftText({ unit: product.unit, quantity, needed, left, measure }) : null;
  return (
    <li data-testid="menu-product-item" data-id={choice.food}>
      <label className="menu-product">
        <input
          data-testid="menu-product-input"
          type="checkbox"
          checked={isIn}
          onChange={(event) => onChange(event.target.checked)}
        />
        <Photo
          image={product.image}
          photoId={product.photoId}
          category={product.category}
          sizes="48px"
          className="size-12 rounded-sm"
        />
        <span className="flex-1 leading-snug">
          <span className="font-semibold">
            {quantity} × {product.name}
          </span>
          , <span className="whitespace-nowrap">{product.unit}</span>
          {rest && <span className="block text-[0.9375rem] text-ink-soft">{rest}</span>}
        </span>
        <span className="font-semibold tabular-nums">{formatMoney(product.priceCents * quantity)}</span>
      </label>
    </li>
  );
}

type NeedsProps = { needs: MenuBasket; choices: Choice[]; isOld: boolean };

function NeedsList({ needs, choices, isOld }: NeedsProps) {
  return (
    <div aria-busy={isOld || undefined} className={isOld ? 'grid gap-5 opacity-60' : 'grid gap-5'}>
      <section data-testid="menu-products-section" aria-labelledby="menu-products">
        <h3 id="menu-products" className="font-bold">
          We bring
        </h3>
        <p className="text-[0.9375rem] text-ink-soft">Take the tick away from what you have at home.</p>
        <ul data-testid="menu-product-list" className="mt-1 divide-y divide-line">
          {choices.map((choice) => (
            <Product key={choice.food} choice={choice} onChange={(isIn) => bring(choice.food, isIn)} />
          ))}
        </ul>
      </section>
      {needs.missing.length > 0 && (
        <Notice kind="info">
          We cannot bring today: {needs.missing.map(({ name }) => name.toLowerCase()).join(', ')}.
        </Notice>
      )}
      {needs.atHome.length > 0 && (
        <section data-testid="menu-home-section" aria-labelledby="menu-home">
          <h3 id="menu-home" className="font-bold">
            You also need
          </h3>
          <ul data-testid="menu-home-list" className="mt-1 text-[0.9375rem]">
            {needs.atHome.map(({ food, name, amount, unit }) => (
              <li data-testid="menu-home-item" data-id={food} key={food}>
                {name}, {amountText(amount, unit)}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

type Props = {
  menu: Menu;
  dishes: RecipeInList[];
  shelf: string | null;
  keeping: Keeping;
  found: Needs;
  choices: Choice[];
};

/** The chosen dishes and everything they need. It asks nothing: one button, and the food is in the basket. */
export function MenuPanel({ menu, dishes, shelf, keeping, found, choices }: Props) {
  const { needs, recipes = [], perPerson, problem, isOld } = found;
  const inBasket = useBasket();
  const [news, setNews] = useState<{ text: string; isBad: boolean } | null>(null);
  const [isSending, setSending] = useState(false);
  const { people, portion } = menu;
  const wanted = choices.filter(({ isIn }) => isIn).length;
  const meals = recipes.map((recipe) => {
    const { id: recipeId, name } = recipe;
    return { recipeId, name, people, portion, foods: foodsOf(recipe, choices) };
  });
  const isPut = wanted > 0 && isInBasket(meals, choices, inBasket);
  const onward = useRef<HTMLAnchorElement>(null);

  const put = async () => {
    setSending(true);
    const text = await putMenuInBasket(meals, shelf).then(
      (done) => ({ text: done, isBad: false }),
      (error: unknown) => ({ text: messageOf(error), isBad: true }),
    );
    setNews(text);
    flushSync(() => setSending(false));
    // The button is gone now, and the keyboard goes on at what took its place.
    onward.current?.focus();
  };

  return (
    <section
      data-testid="your-menu"
      id="your-menu"
      aria-labelledby="menu-title"
      className="menu-side below-head"
    >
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
              <ul data-testid="menu-dish-list">
                {dishes.map((dish) => (
                  <li
                    data-testid="menu-dish"
                    data-id={dish.id}
                    key={dish.id}
                    className="menu-dish flex items-center justify-between gap-2"
                  >
                    <Link
                      data-testid="menu-dish-link"
                      href={`/menus/${dish.id}?people=${people}&portion=${portion}`}
                      className="font-semibold hover:underline"
                    >
                      {dish.name}
                    </Link>
                    <IconButton
                      data-testid="menu-dish-remove"
                      icon="close"
                      label={`Take ${dish.name} off the menu`}
                      onClick={() => toggleDish(dish.id)}
                    />
                  </li>
                ))}
              </ul>
              {!isPut && !isOld && (
                <p className="-mt-2 text-[0.9375rem] text-ink-soft">
                  {inBasket.lines.length === 0
                    ? 'Nothing is in your basket yet.'
                    : 'This menu is not in your basket yet.'}
                </p>
              )}
              {perPerson && (
                <details data-testid="menu-nutrition" className="border-t border-line pt-3">
                  <summary data-testid="menu-nutrition-toggle" className="font-semibold">
                    Per person: {kcalText(perPerson.kcal) ?? energyText(perPerson)}
                  </summary>
                  <div className="mt-3">
                    <NutritionTable nutrition={perPerson} title="All dishes together" per="per person" />
                  </div>
                </details>
              )}
              {problem && <Notice>{problem}</Notice>}
              {needs && <NeedsList needs={needs} choices={choices} isOld={isOld} />}
              {needs && !isOld && (
                <EatingOut needs={needs} dishes={dishes} isWhole={wanted === choices.length} />
              )}
            </div>
            <div className="mt-4 grid gap-3 border-t border-line pt-4 empty:hidden">
              {needs && needs.items.length > 0 && (
                <>
                  <p className="flex justify-between text-heading font-bold tabular-nums">
                    <span>Food for {peopleText(people)}</span>
                    <span>{formatMoney(totalOf(choices))}</span>
                  </p>
                  {isPut ? (
                    <>
                      <p className="flex items-center gap-2 font-semibold text-leaf">
                        <Icon name="check" size={20} />
                        In your basket
                      </p>
                      <ButtonLink data-testid="to-basket" ref={onward} href="/basket" look="soft">
                        See the basket
                      </ButtonLink>
                    </>
                  ) : (
                    <Button
                      data-testid="menu-to-basket"
                      busy={isSending}
                      disabled={isOld || wanted === 0}
                      onClick={put}
                    >
                      {wanted === 0 ? 'Choose a product' : `Add ${productsText(wanted)} to the basket`}
                    </Button>
                  )}
                </>
              )}
              <div role="status">
                {isPut && news && !news.isBad && <p className="text-[0.9375rem]">{news.text}</p>}
              </div>
              {news?.isBad && <Notice>{news.text}</Notice>}
              <SaveMenu menu={menu} keeping={keeping} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
