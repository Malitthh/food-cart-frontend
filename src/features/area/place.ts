import { z } from 'zod';
import type { Destination } from '@/api/endpoints';
import type { Address, Nearest } from '@/api/schemas';

export const PLACE_COOKIE = 'shop.place';

/** Where a visitor lives, and the store that serves them. */
export type Area = Nearest & {
  to: Destination;
  isSaved: boolean;
  /** For a restaurant that is further away than a store usually goes: from here on it comes. */
  farFromCents: number | null;
};

/** The store that brings food there, be it every basket or only the large ones of a restaurant. */
export const storeFor = (area: Area | null | undefined) =>
  area && (area.delivers || area.farFromCents !== null) ? area.warehouse : undefined;

export const placeChoice = z.object({
  city: z.string().trim().min(2).max(60),
  postalCode: z.string().regex(/^\d{4}$/),
});

/** Anybody can edit a cookie, so it is read like any other input. */
export function readPlace(text: string | undefined): Destination | null {
  try {
    return placeChoice.parse(JSON.parse(text ?? ''));
  } catch {
    return null;
  }
}

/** The saved point is the exact door when the customer moved the pin, so the distance is right to the kilometre. */
export const placeOf = ({ city, postalCode, lat, lng }: Address): Destination => ({
  city,
  postalCode,
  pin: { lat, lng },
});
