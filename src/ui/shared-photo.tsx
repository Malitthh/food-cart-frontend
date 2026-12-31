import { type ComponentProps, ViewTransition } from 'react';
import { Photo } from './photo';

/** The photo of a product in a list and on its page is one thing to the browser, so it grows from here to there. */
export function SharedPhoto({ id, ...photo }: ComponentProps<typeof Photo> & { id: string }) {
  return (
    <ViewTransition name={`photo-${id}`} default="none" share="auto">
      <Photo {...photo} />
    </ViewTransition>
  );
}
