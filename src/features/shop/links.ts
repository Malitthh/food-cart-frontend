import { toQuery } from '@/api/client';
import { type Filters, filtersToQuery } from '@/lib/params';

/** The address of the catalogue with one thing changed. */
export const hrefFor = (filters: Filters, change?: Partial<Filters>) =>
  `/products${toQuery(filtersToQuery(filters, change))}`;
