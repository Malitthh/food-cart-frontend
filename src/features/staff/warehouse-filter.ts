import type { Warehouse } from '@/api/schemas';
import { idParam, type RawParams } from '@/lib/params';
import type { Filter } from '@/ui/filter-selects';

/**
 * The admin sees all stores, and a store only itself, so there it has nothing to choose.
 * The choice is in the address, so a bookmark opens the same store again.
 */
export const warehouseFilter = (
  warehouses: Pick<Warehouse, 'id' | 'name'>[],
  value: string | undefined,
): Filter[] =>
  warehouses.length < 2
    ? []
    : [
        {
          name: 'warehouseId',
          label: 'Store',
          value,
          options: [['', 'All stores'], ...warehouses.map(({ id, name }): [string, string] => [id, name])],
        },
      ];

export const warehouseParam = (params: RawParams) => idParam(params.warehouseId);
