import type { ApplicationStatus } from '@/api/platform-schemas';
import type {
  OrderStatus,
  PhotoStatus,
  ProductStatus,
  RunStatus,
  TransferStatus,
  VehicleStatus,
} from '@/api/schemas';
import { cx } from '@/lib/cx';
import { ORDER_NAMES, PHOTO_NAMES, PRODUCT_NAMES, TRANSFER_NAMES, VEHICLE_NAMES } from '@/lib/labels';
import { RUN_NAMES } from '@/lib/runs';
import { Icon, type IconName } from './icon';

const TONES = {
  waiting: { icon: 'clock', colour: 'bg-honey-soft text-on-honey-soft' },
  moving: { icon: 'wheel', colour: 'bg-moving-soft text-on-moving-soft' },
  good: { icon: 'check', colour: 'bg-leaf-soft text-on-leaf-soft' },
  bad: { icon: 'warning', colour: 'bg-error-soft text-on-error-soft' },
  quiet: { icon: 'close', colour: 'bg-surface-high text-ink-soft' },
} satisfies Record<string, { icon: IconName; colour: string }>;
type Tone = keyof typeof TONES;

/** A state in one word. Colour and sign repeat what the word already says. */
export function Tag({ tone, status, children }: { tone: Tone; status: string; children: string }) {
  const { icon, colour } = TONES[tone];
  return (
    <span
      data-testid="status"
      data-status={status}
      className={cx(
        'status inline-flex items-center gap-1 rounded-sm whitespace-nowrap px-2 py-0.5 text-[0.875rem] font-semibold',
        colour,
      )}
    >
      <Icon name={icon} size={15} />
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
const PHOTO_TONES: Record<PhotoStatus, Tone> = { draft: 'waiting', approved: 'good', rejected: 'bad' };
const PRODUCT_TONES: Record<ProductStatus, Tone> = {
  draft: 'waiting',
  approved: 'good',
  rejected: 'bad',
  offered: 'waiting',
  declined: 'quiet',
};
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

const APPLICATION: Record<ApplicationStatus, { tone: Tone; name: string }> = {
  draft: { tone: 'quiet', name: 'Not sent yet' },
  sent: { tone: 'waiting', name: 'To read' },
  returned: { tone: 'bad', name: 'Sent back' },
  approved: { tone: 'good', name: 'Approved' },
};

export const ApplicationTag = ({ status }: { status: ApplicationStatus }) => (
  <Tag tone={APPLICATION[status].tone} status={status}>
    {APPLICATION[status].name}
  </Tag>
);
export const PhotoTag = ({ status }: { status: PhotoStatus }) => (
  <Tag tone={PHOTO_TONES[status]} status={status}>
    {PHOTO_NAMES[status]}
  </Tag>
);
export const RunTag = ({ status }: { status: RunStatus }) => (
  <Tag tone={RUN_TONES[status]} status={status}>
    {RUN_NAMES[status]}
  </Tag>
);
export const TransferTag = ({ status }: { status: TransferStatus }) => (
  <Tag tone={TRANSFER_TONES[status]} status={status}>
    {TRANSFER_NAMES[status]}
  </Tag>
);
export const OrderTag = ({ status }: { status: OrderStatus }) => (
  <Tag tone={ORDER_TONES[status]} status={status}>
    {ORDER_NAMES[status]}
  </Tag>
);
type ProductProps = { status: ProductStatus; names?: Record<ProductStatus, string> };
export const ProductTag = ({ status, names = PRODUCT_NAMES }: ProductProps) => (
  <Tag tone={PRODUCT_TONES[status]} status={status}>
    {names[status]}
  </Tag>
);
export const VehicleTag = ({ status }: { status: VehicleStatus }) => (
  <Tag tone={VEHICLE_TONES[status]} status={status}>
    {VEHICLE_NAMES[status]}
  </Tag>
);
