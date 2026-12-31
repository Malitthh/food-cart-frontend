'use client';

import { usePathname, useRouter } from 'next/navigation';
import { createContext, type ReactNode, use, useCallback, useEffect, useState } from 'react';
import { api } from '@/api/browser';
import { messageOf, toQuery } from '@/api/client';
import { useToast } from '@/ui/toast';

type Favourites = { has: (id: string) => boolean; toggle: (id: string, name: string) => Promise<void> };

const FavouritesContext = createContext<Favourites | null>(null);

export function useFavourites() {
  const state = use(FavouritesContext);
  if (!state) throw new Error('useFavourites needs a FavouritesProvider above it');
  return state;
}

type Props = { saved: string[]; isGuest: boolean; children: ReactNode };

/** Which products have a heart. A press shows at once, and goes back when the back end says no. */
export function FavouritesProvider({ saved, isGuest, children }: Props) {
  const [ids, setIds] = useState(() => new Set(saved));
  const router = useRouter();
  const path = usePathname();
  const toast = useToast();

  const savedKey = saved.join(' ');
  useEffect(() => setIds(new Set(savedKey.split(' '))), [savedKey]);

  const set = useCallback((id: string, isIn: boolean) => {
    setIds((now) => {
      const next = new Set(now);
      if (isIn) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const toggle = async (id: string, name: string) => {
    if (isGuest) return router.push(`/sign-in${toQuery({ next: `/products/${id}`, why: 'favourite' })}`);
    const isIn = !ids.has(id);
    set(id, isIn);
    try {
      await (isIn ? api.addFavourite(id) : api.removeFavourite(id));
      toast(isIn ? `${name} is in your favourites` : `${name} is no longer a favourite`);
      if (path === '/favourites') router.refresh();
    } catch (error) {
      set(id, !isIn);
      toast(messageOf(error), true);
    }
  };

  return <FavouritesContext value={{ has: (id) => ids.has(id), toggle }}>{children}</FavouritesContext>;
}
