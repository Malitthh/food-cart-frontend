import { FilterLinks } from '@/ui/filter-links';

/** The same things in two ways: one under the other, or on their days. */
export const ListOrCalendar = ({ path, isCalendar = false }: { path: string; isCalendar?: boolean }) => (
  <FilterLinks
    label="Show as"
    isJoined
    entries={[
      { label: 'List', href: path, isActive: !isCalendar },
      { label: 'Calendar', href: `${path}/calendar`, isActive: isCalendar },
    ]}
  />
);
