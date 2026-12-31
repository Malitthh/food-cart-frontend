import type { ReactNode } from 'react';
import type { OrderStatus, ProductStatus, RunStatus, TransferStatus, VehicleStatus } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { ORDER_NAMES, PRODUCT_NAMES, TRANSFER_NAMES, VEHICLE_NAMES } from '@/lib/labels';
import { RUN_NAMES } from '@/lib/runs';

const TONES = {
  waiting: 'bg-orange-soft text-on-orange-soft',
  moving: 'bg-primary-soft text-on-primary-soft',
  good: 'bg-leaf-soft text-on-leaf-soft',
  bad: 'bg-error-soft text-on-error-soft',
  quiet: 'bg-surface-high text-ink-soft',
};
type Tone = keyof typeof TONES;

/** A state in one word. The colour repeats what the word already says. */
export function Tag({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={cx(
        'inline-block rounded-sm whitespace-nowrap px-2 py-0.5 text-[0.875rem] font-semibold',
        TONES[tone],
      )}
    >
      {children}
    </span>
  );
}

const ORDER_TONES: Record<OrderStatus, Tone> = {
  pending: 'waiting',
  processing: 'moving',
  shipped: 'moving',
  delivered: 'good',
  cancelled: 'quiet',
};
const PRODUCT_TONES: Record<ProductStatus, Tone> = { draft: 'waiting', approved: 'good', rejected: 'bad' };
const VEHICLE_TONES: Record<VehicleStatus, Tone> = {
  free: 'good',
  'on-delivery': 'moving',
  'off-road': 'quiet',
};

const RUN_TONES: Record<RunStatus, Tone> = { planned: 'waiting', driving: 'moving', done: 'good' };
const TRANSFER_TONES: Record<TransferStatus, Tone> = {
  planned: 'waiting',
  'on-the-way': 'moving',
  received: 'good',
  cancelled: 'quiet',
};

export const RunTag = ({ status }: { status: RunStatus }) => (
  <Tag tone={RUN_TONES[status]}>{RUN_NAMES[status]}</Tag>
);
export const TransferTag = ({ status }: { status: TransferStatus }) => (
  <Tag tone={TRANSFER_TONES[status]}>{TRANSFER_NAMES[status]}</Tag>
);
export const OrderTag = ({ status }: { status: OrderStatus }) => (
  <Tag tone={ORDER_TONES[status]}>{ORDER_NAMES[status]}</Tag>
);
export const ProductTag = ({ status }: { status: ProductStatus }) => (
  <Tag tone={PRODUCT_TONES[status]}>{PRODUCT_NAMES[status]}</Tag>
);
export const VehicleTag = ({ status }: { status: VehicleStatus }) => (
  <Tag tone={VEHICLE_TONES[status]}>{VEHICLE_NAMES[status]}</Tag>
);
