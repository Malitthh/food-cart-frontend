import type { Warehouse } from '@/api/schemas';
import { idParam, type RawParams } from '@/lib/params';
import { FilterLinks } from '@/ui/filter-links';

type Props = {
  warehouses: Pick<Warehouse, 'id' | 'name'>[];
  chosen: string | undefined;
  hrefOf: (warehouseId: string | undefined) => string;
};

/** Most people work in one building. The choice is in the address, so a bookmark opens their own warehouse. */
export function WarehouseLinks({ warehouses, chosen, hrefOf }: Props) {
  return (
    <FilterLinks
      label="Warehouse"
      entries={[
        { label: 'All warehouses', href: hrefOf(undefined), isActive: chosen === undefined },
        ...warehouses.map(({ id, name }) => ({ label: name, href: hrefOf(id), isActive: chosen === id })),
      ]}
    />
  );
}

export const warehouseParam = (params: RawParams) => idParam(params.warehouseId);
