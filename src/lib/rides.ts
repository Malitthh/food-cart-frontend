import type { Order, Run } from '@/api/schemas';

const WITHOUT_PLATE: Partial<Record<Run['vehicle']['type'], string>> = {
  foot: 'on foot',
  bicycle: 'by bicycle',
};

/** "with HD-01", or "on foot" for somebody who needs no number plate. */
export const comesHow = ({ plate, type }: Pick<Run['vehicle'], 'plate' | 'type'>) =>
  WITHOUT_PLATE[type] ?? `with ${plate}`;
/** The same as a short name in a list: "HD-01" or "On foot". */
export const vehicleName = ({ plate, type }: Pick<Run['vehicle'], 'plate' | 'type'>) =>
  plate || comesHow({ plate, type }).replace(/^[ob]/, (start) => start.toUpperCase());

/** For the customer, who sees no kind of vehicle. Without a plate the name alone says enough. */
export const withPlate = ({ plate }: NonNullable<Order['trip']>) => (plate ? ` with ${plate}` : '');
