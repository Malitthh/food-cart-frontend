import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { getShelf } from '@/features/area/server';
import { Planner } from '@/features/menus/planner';
import type { RawParams } from '@/lib/params';
import { FilterLinks } from '@/ui/filter-links';

export const metadata: Metadata = { title: 'Menus' };

const filters = (isVegetarian: boolean) => [
  { label: 'All', href: '/menus', isActive: !isVegetarian },
  { label: 'Vegetarian', href: '/menus?vegetarian=true', isActive: isVegetarian },
];

export default async function MenusPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const isVegetarian = (await searchParams).vegetarian === 'true';
  const [dishes, shelf] = await Promise.all([(await getApi()).recipes(), getShelf()]);
  return (
    <div className="wrap pt-8">
      <h1 className="text-title sm:text-[3rem] sm:leading-tight">What do you want to cook?</h1>
      <p className="mt-2 mb-6 max-w-prose text-lg text-ink-soft">
        Choose dishes and say who eats. We put the right food in your basket, and you get the recipes.
      </p>
      <Planner
        dishes={dishes}
        isVegetarian={isVegetarian}
        shelf={shelf?.id ?? null}
        filter={
          <div>
            <p className="mb-1.5 font-semibold">Which dishes?</p>
            <FilterLinks label="Dishes" entries={filters(isVegetarian)} isJoined />
          </div>
        }
      />
    </div>
  );
}
