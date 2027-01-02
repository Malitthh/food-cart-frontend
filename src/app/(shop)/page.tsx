import { getApi, getVisitor } from '@/api/server';
import { getShelf } from '@/features/area/server';
import { EasyHome } from '@/features/easy/home';
import { isEasy } from '@/features/easy/server';
import { buyerOf } from '@/features/layout/menu';
import { DishCard } from '@/features/menus/dish-card';
import { Hero } from '@/features/shop/hero';
import { ProductGrid } from '@/features/shop/product-grid';
import { photosFirst } from '@/lib/pictures';
import { ButtonLink } from '@/ui/button';

const POPULAR = 12;
/** Asks for more than it shows, because some popular food has no photo yet. */
const TO_CHOOSE_FROM = 2 * POPULAR;
const DISHES = 4;

export default async function HomePage() {
  if (await isEasy()) return <EasyHome visitor={await getVisitor()} />;
  const [api, visitor, shelf] = await Promise.all([getApi(), getVisitor(), getShelf()]);
  const [{ data, total }, dishes] = await Promise.all([
    api.products({ sort: 'popular', pageSize: TO_CHOOSE_FROM, at: shelf?.id }),
    api.recipes({ meal: 'dinner' }),
  ]);

  return (
    <>
      <Hero />
      <section data-testid="popular-section" aria-labelledby="popular" className="wrap pt-6">
        <h2 id="popular" className="mb-4 text-title">
          Most popular
        </h2>
        <ProductGrid
          products={photosFirst(data).slice(0, POPULAR)}
          buyer={buyerOf(visitor)}
          place={shelf?.name}
          isFirst
        />
        <p className="mt-10">
          <ButtonLink data-testid="all-products" href="/products" look="line">
            See all {total} products
          </ButtonLink>
        </p>
      </section>
      <section data-testid="dinner-section" aria-labelledby="dinner" className="wrap pt-16">
        <h2 id="dinner" className="text-title">
          Nothing planned for dinner?
        </h2>
        <p className="mt-1 mb-5 max-w-prose text-lg text-ink-soft">
          Choose a dish and say who eats. We put the right food in your basket.
        </p>
        <ul data-testid="dinner-list" className="grid gap-x-5 gap-y-9 min-[26rem]:grid-cols-2 lg:grid-cols-4">
          {photosFirst(dishes)
            .slice(0, DISHES)
            .map((dish) => (
              <li data-testid="dinner-item" data-id={dish.id} key={dish.id}>
                <DishCard dish={dish} />
              </li>
            ))}
        </ul>
        <p className="mt-10">
          <ButtonLink data-testid="to-menus" href="/menus" look="line" icon="pot">
            Plan a menu
          </ButtonLink>
        </p>
      </section>
    </>
  );
}
