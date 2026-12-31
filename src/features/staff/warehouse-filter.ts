import type { Warehouse } from '@/api/schemas';
import { idParam, type RawParams } from '@/lib/params';
import type { Filter } from '@/ui/filter-selects';

/** Most people work in one building. The choice is in the address, so a bookmark opens their own warehouse. */
export const warehouseFilter = (
  warehouses: Pick<Warehouse, 'id' | 'name'>[],
  value: string | undefined,
): Filter => ({
  name: 'warehouseId',
  label: 'Warehouse',
  value,
  options: [['', 'All warehouses'], ...warehouses.map(({ id, name }): [string, string] => [id, name])],
});

export const warehouseParam = (params: RawParams) => idParam(params.warehouseId);
