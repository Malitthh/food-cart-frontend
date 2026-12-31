import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const metadata: Metadata = { title: 'Nothing here' };

/** Catches every address that no other page answers, so the 404 page keeps the header of the shop. */
export default function MissingPage() {
  notFound();
}
