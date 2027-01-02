import { ButtonLink } from './button';
import { Empty } from './empty';

/** The 404 page. It stands inside the usual header, so the search and the basket stay in reach. */
export function NothingHere() {
  return (
    <Empty
      icon="search"
      as="h1"
      title="There is nothing here"
      action={
        <ButtonLink href="/" data-testid="to-shop">
          Go to the shop
        </ButtonLink>
      }
      className="py-24"
    >
      The page may have moved, or the address has a typing mistake.
    </Empty>
  );
}
