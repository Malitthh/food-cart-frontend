import type { Metadata } from 'next';
import { getApi, getVisitor } from '@/api/server';
import { getShelf } from '@/features/area/server';
import { canBuy, MY_MENUS } from '@/features/layout/menu';
import { Planner } from '@/features/menus/planner';
import type { RawParams } from '@/lib/params';
import { ButtonLink } from '@/ui/button';
import { FilterLinks } from '@/ui/filter-links';

export const metadata: Metadata = { title: 'Menus' };

const filters = (isVegetarian: boolean) => [
  { key: 'all', label: 'All', href: '/menus', isActive: !isVegetarian },
  { key: 'vegetarian', label: 'Vegetarian', href: '/menus?vegetarian=true', isActive: isVegetarian },
];

export default async function MenusPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const isVegetarian = (await searchParams).vegetarian === 'true';
  const [dishes, shelf, visitor] = await Promise.all([(await getApi()).recipes(), getShelf(), getVisitor()]);
  const isBuyer = visitor !== null && canBuy(visitor);
  return (
    <div className="wrap pt-8">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <h1 id="page-title" data-testid="page-title" className="text-title sm:text-[3rem] sm:leading-tight">
          What do you want to cook?
        </h1>
        {isBuyer && (
          <ButtonLink data-testid="to-my-menus" href={MY_MENUS.href} look="soft">
            {MY_MENUS.label}
          </ButtonLink>
        )}
      </div>
      <p className="mt-2 mb-6 max-w-prose text-lg text-ink-soft">
        Choose dishes and say who eats. We put the right food in your basket, and you get the recipes.
      </p>
      <Planner
        dishes={dishes}
        isVegetarian={isVegetarian}
        shelf={shelf?.id ?? null}
        keeping={visitor ? (isBuyer ? 'yes' : 'no') : 'sign-in'}
        filter={
          <div>
            <p className="mb-1.5 font-semibold">Which dishes?</p>
            <FilterLinks testId="dish-filter" label="Dishes" entries={filters(isVegetarian)} isJoined />
          </div>
        }
      />
    </div>
  );
}
