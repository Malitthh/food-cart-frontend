import { SEARCH_LOOK, SearchFields, type SearchProps } from '@/ui/search-form';
import type { PeopleList } from './people-search';
import { searchPeople } from './search-people';

/** Searches people. Looks like the search for products, but keeps the name out of the address. */
export function PeopleSearch({ list, keep, ...fields }: SearchProps & { list: PeopleList }) {
  return (
    <search className="contents">
      <form action={searchPeople} className={SEARCH_LOOK}>
        <SearchFields {...fields} keep={{ ...keep, list }} />
      </form>
    </search>
  );
}
