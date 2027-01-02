import { getApi } from '@/api/server';
import { getArea } from '@/features/area/server';
import { nextTime, timeInSentence } from '@/lib/delivery';
import { Icon } from '@/ui/icon';

/**
 * When the food could be at the door. Far away a store closes earlier, which only a basket knows, so there it does
 * not stand. Without an answer from the back end, or a free place, it is not there either.
 */
export async function NextDelivery({ className }: { className?: string }) {
  const [api, area] = await Promise.all([getApi(), getArea()]);
  if (!area?.delivers) return null;
  const next = nextTime(await api.deliveryDays(area.warehouse.id).catch(() => []));
  if (!next) return null;
  return (
    <div className={className}>
      <p className="flex items-center gap-2 whitespace-nowrap">
        <Icon name="van" />
        Next delivery {timeInSentence(next, new Date())}
      </p>
    </div>
  );
}
