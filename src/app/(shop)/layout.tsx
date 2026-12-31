import type { ReactNode } from 'react';
import { getApi, getVisitor } from '@/api/server';
import { getArea } from '@/features/area/server';
import { BasketProvider } from '@/features/basket/provider';
import { BasketSheet } from '@/features/basket/sheet';
import { FavouritesProvider } from '@/features/favourites/provider';
import { ShopBar } from '@/features/layout/bottom-bar';
import { Footer } from '@/features/layout/footer';
import { ShopHeader } from '@/features/layout/header';
import { canBuy } from '@/features/layout/menu';

export default async function ShopLayout({ children }: { children: ReactNode }) {
  const [visitor, area] = await Promise.all([getVisitor(), getArea()]);
  const hasAccount = visitor !== null && canBuy(visitor.role);
  const favourites = hasAccount ? await (await getApi()).favourites() : [];
  return (
    <BasketProvider area={area} role={visitor?.role}>
      <FavouritesProvider saved={favourites.map((product) => product.id)} isGuest={visitor === null}>
        <ShopHeader visitor={visitor} area={area} />
        <main id="content" className="flex-1">
          {children}
        </main>
        <Footer />
        <BasketSheet />
        <ShopBar role={visitor?.role} />
      </FavouritesProvider>
    </BasketProvider>
  );
}
