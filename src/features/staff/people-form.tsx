import { SearchBox, type SearchProps } from '@/ui/search-form';
import type { PeopleList } from './people-search';
import { searchPeople } from './search-people';

type Props = Omit<SearchProps, 'action'> & { list: PeopleList };

/** Searches people. Looks like the search for products, but keeps the name out of the address. */
export function PeopleSearch({ list, ...fields }: Props) {
  return (
    <search className="contents">
      <form
        data-testid="people-search-form"
        id="people-search"
        name="people-search"
        action={searchPeople}
        className="list-search"
      >
        <input type="hidden" name="list" value={list} />
        <SearchBox {...fields} action={list} />
      </form>
    </search>
  );
}
