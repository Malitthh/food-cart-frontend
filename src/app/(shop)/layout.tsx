import type { ReactNode } from 'react';
import { getApi, getVisitor } from '@/api/server';
import { storeFor } from '@/features/area/place';
import { getArea } from '@/features/area/server';
import { BasketProvider } from '@/features/basket/provider';
import { BasketSheet } from '@/features/basket/sheet';
import { EasyHeader } from '@/features/easy/header';
import { isEasy } from '@/features/easy/server';
import { FavouritesProvider } from '@/features/favourites/provider';
import { ShopBar } from '@/features/layout/bottom-bar';
import { Footer } from '@/features/layout/footer';
import { ShopHeader } from '@/features/layout/header';
import { canBuy } from '@/features/layout/menu';

export default async function ShopLayout({ children }: { children: ReactNode }) {
  const [visitor, area, easy] = await Promise.all([getVisitor(), getArea(), isEasy()]);
  const hasAccount = visitor !== null && canBuy(visitor);
  const api = await getApi();
  const [favourites, business] = await Promise.all([
    hasAccount ? api.favourites() : [],
    hasAccount && visitor.role === 'restaurant' ? api.business() : null,
  ]);
  return (
    <BasketProvider area={area} isBusiness={business !== null}>
      <FavouritesProvider saved={favourites.map((product) => product.id)} isGuest={visitor === null}>
        {easy ? (
          <EasyHeader visitor={visitor} shelf={storeFor(area)?.id} />
        ) : (
          <ShopHeader visitor={visitor} area={area} />
        )}
        <main data-testid="main" id="content" className="flex-1">
          {children}
        </main>
        <Footer />
        <BasketSheet />
        {!easy && <ShopBar visitor={visitor && { role: visitor.role, approved: visitor.approved }} />}
      </FavouritesProvider>
    </BasketProvider>
  );
}
