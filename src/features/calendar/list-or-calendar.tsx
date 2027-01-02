import { FilterLinks } from '@/ui/filter-links';

/** The same things in two ways: one under the other, or on their days. */
export const ListOrCalendar = ({ path, isCalendar = false }: { path: string; isCalendar?: boolean }) => (
  <FilterLinks
    testId="show-as"
    label="Show as"
    isJoined
    entries={[
      { key: 'list', label: 'List', href: path, isActive: !isCalendar },
      { key: 'calendar', label: 'Calendar', href: `${path}/calendar`, isActive: isCalendar },
    ]}
  />
);
