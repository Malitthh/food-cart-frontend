import type { Metadata } from 'next';
import Link from 'next/link';
import { cache } from 'react';
import { PORTIONS, type Recipe } from '@/api/schemas';
import { getApi, orNotFound } from '@/api/server';
import { getShelf } from '@/features/area/server';
import { DishButton } from '@/features/menus/dish-card';
import { EatingOut } from '@/features/menus/eating-out';
import { MenuNews } from '@/features/menus/menu-news';
import { PrintButton } from '@/features/menus/print-button';
import { RecipeServings } from '@/features/menus/recipe-servings';
import { aboutText, amountText, containsText, MAX_PEOPLE, MEAL_NAMES, peopleText } from '@/lib/amounts';
import { oneOf, pageParam, type RawParams } from '@/lib/params';
import { NutritionTable } from '@/ui/nutrition-table';
import { Photo } from '@/ui/photo';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<RawParams> };

const USUAL_PEOPLE = 2;
const load = cache(async (id: string, people: number, portion: Recipe['portion']) =>
  orNotFound((await getApi()).recipe(id, { people, portion })),
);
async function recipeOf({ params, searchParams }: Props) {
  const query = await searchParams;
  const people = query.people ? Math.min(MAX_PEOPLE, pageParam(query.people)) : USUAL_PEOPLE;
  return load((await params).id, people, oneOf(PORTIONS, query.portion) ?? 'normal');
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { name, summary } = await recipeOf(props);
  return { title: name, description: summary };
}

function Amounts({ rows }: { rows: Recipe['ingredients'] }) {
  return (
    <ul data-testid="ingredient-list" className="divide-y divide-line border-y border-line">
      {rows.map(({ food, name, amount, unit, about }) => (
        <li
          data-testid="ingredient"
          data-id={food}
          key={food}
          className="ingredient flex justify-between gap-4 py-2"
        >
          <span className="font-semibold">{name}</span>
          <span className="text-right tabular-nums">
            {amountText(amount, unit)}
            {about && ` (${aboutText(about)})`}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default async function RecipePage(props: Props) {
  const recipe = await recipeOf(props);
  const [api, shelf] = await Promise.all([getApi(), getShelf()]);
  const { id: recipeId, people: eaters, portion: size } = recipe;
  const needs = await api.menuBasket([{ recipeId, people: eaters, portion: size }], shelf?.id ?? null);
  const { name, meal, minutes, summary, image, contains, people, portion } = recipe;
  return (
    <div className="wrap pt-6">
      <p className="print:hidden">
        <Link data-testid="back-link" href="/menus" className="font-semibold text-primary hover:underline">
          Menus
        </Link>
      </p>
      <div className="mt-4 grid gap-x-14 gap-y-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Photo
          image={image}
          shape="dish"
          eager
          sizes="(min-width: 768px) 40vw, 90vw"
          className="w-[min(100%,58svh)] rounded-lg md:w-full print:hidden"
        />
        <div className="self-center">
          <h1 id="page-title" data-testid="page-title" className="text-title sm:text-[3rem] sm:leading-tight">
            {name}
          </h1>
          <p className="mt-2 text-lg text-ink-soft">{summary}</p>
          <p className="mt-3">
            {MEAL_NAMES[meal]}, {minutes} minutes, for {peopleText(people)}
          </p>
          {contains.length > 0 && <p className="mt-1 font-semibold">{containsText(contains)}.</p>}
          <div className="mt-6 print:hidden">
            <RecipeServings people={people} portion={portion} />
          </div>
          <div className="mt-6 flex flex-wrap gap-3 print:hidden">
            <DishButton dish={recipe} large />
            <PrintButton />
          </div>
          <MenuNews id={recipe.id} />
        </div>
      </div>
      <div className="mt-12 grid items-start gap-x-14 gap-y-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="grid gap-8">
          <section data-testid="food-section" aria-labelledby="food">
            <h2 id="food" className="mb-3 text-heading">
              From the shop
            </h2>
            <Amounts rows={recipe.ingredients} />
          </section>
          {recipe.atHome.length > 0 && (
            <section data-testid="home-section" aria-labelledby="home">
              <h2 id="home" className="mb-3 text-heading">
                From your kitchen
              </h2>
              <Amounts rows={recipe.atHome} />
            </section>
          )}
          <EatingOut needs={needs} dishes={[recipe]} />
        </div>
        <div className="grid gap-10">
          <section data-testid="steps-section" aria-labelledby="steps">
            <h2 id="steps" className="mb-3 text-heading">
              How to cook it
            </h2>
            <ol data-testid="recipe-steps" className="steps">
              {recipe.steps.map((step) => (
                <li data-testid="recipe-step" className="recipe-step" key={step}>
                  <label className="step">
                    <input data-testid="recipe-step-done" type="checkbox" />
                    <span>{step}</span>
                  </label>
                </li>
              ))}
            </ol>
          </section>
          <NutritionTable nutrition={recipe.nutrition} title="Nutrition" per="per person" />
        </div>
      </div>
    </div>
  );
}
