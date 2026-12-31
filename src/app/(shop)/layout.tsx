import type { ReactNode } from 'react';
import { getVisitor } from '@/api/server';
import { BasketSheet } from '@/features/basket/sheet';
import { Footer } from '@/features/layout/footer';
import { Header } from '@/features/layout/header';

export default async function ShopLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header visitor={await getVisitor()} />
      <main id="content" className="flex-1">
        {children}
      </main>
      <Footer />
      <BasketSheet />
    </>
  );
}
