import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { getShelf } from '@/features/area/server';
import { MENUS, MY_MENUS } from '@/features/layout/menu';
import { SavedMenuCard } from '@/features/menus/saved-menu-card';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';

export const metadata: Metadata = { title: MY_MENUS.label };

export default async function MyMenusPage() {
  const [menus, shelf] = await Promise.all([(await getApi()).savedMenus(), getShelf()]);
  if (menus.length === 0) {
    return (
      <Empty
        as="h1"
        icon="pot"
        title="No saved menus yet"
        action={
          <ButtonLink data-testid="to-menus" href={MENUS.href}>
            Choose dishes
          </ButtonLink>
        }
      >
        Choose some dishes, give the menu a name, and you find it here with its calories.
      </Empty>
    );
  }
  return (
    <div className="wrap pt-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 id="page-title" data-testid="page-title" className="text-title">
          {MY_MENUS.label}
        </h1>
        <ButtonLink data-testid="to-menus" href={MENUS.href} look="soft">
          Choose dishes
        </ButtonLink>
      </div>
      <ul data-testid="saved-menu-list" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {menus.map((menu) => (
          <li data-testid="saved-menu-item" data-id={menu.id} key={menu.id} className="grid">
            <SavedMenuCard menu={menu} shelf={shelf?.id ?? null} />
          </li>
        ))}
      </ul>
    </div>
  );
}
