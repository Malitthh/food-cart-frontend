import { z } from 'zod';
import type { Destination } from '@/api/endpoints';
import type { Address, Nearest } from '@/api/schemas';

export const PLACE_COOKIE = 'shop.place';

/** Where a visitor lives, and the warehouse that serves them. */
export type Area = Nearest & { to: Destination; isSaved: boolean };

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
