import type { ReactNode } from 'react';
import { getApi, getVisitor } from '@/api/server';
import { BasketSheet } from '@/features/basket/sheet';
import { FavouritesProvider } from '@/features/favourites/provider';
import { ShopBar } from '@/features/layout/bottom-bar';
import { Footer } from '@/features/layout/footer';
import { ShopHeader } from '@/features/layout/header';

export default async function ShopLayout({ children }: { children: ReactNode }) {
  const visitor = await getVisitor();
  const favourites = visitor?.role === 'customer' ? await (await getApi()).favourites() : [];
  return (
    <FavouritesProvider saved={favourites.map((product) => product.id)} isGuest={visitor === null}>
      <ShopHeader visitor={visitor} />
      <main id="content" className="flex-1">
        {children}
      </main>
      <Footer />
      <BasketSheet />
      <ShopBar role={visitor?.role} />
    </FavouritesProvider>
  );
}
