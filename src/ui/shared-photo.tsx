import { type ComponentProps, ViewTransition } from 'react';
import { Photo } from './photo';

type Props = ComponentProps<typeof Photo> & {
  id: string;
  /** The same product stands further down on this page too, and only one of them can grow. */
  isTwin?: boolean;
};

/** The photo of a product in a list and on its page is one thing to the browser, so it grows from here to there. */
export function SharedPhoto({ id, isTwin, ...photo }: Props) {
  if (isTwin) return <Photo {...photo} />;
  return (
    <ViewTransition name={`photo-${id}`} default="none" share="auto">
      <Photo {...photo} />
    </ViewTransition>
  );
}
