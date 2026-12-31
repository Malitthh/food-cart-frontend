import { getApi } from '@/api/server';
import { getArea } from '@/features/area/server';
import { nextTime, timeInSentence } from '@/lib/delivery';
import { Icon } from '@/ui/icon';

/**
 * When the food could be at the door. Homes far away have an earlier closing time, which only a basket knows, so for
 * them it is not there. Without an answer from the back end, or a free place, it is not there either.
 */
export async function NextDelivery({ className }: { className?: string }) {
  const [api, area] = await Promise.all([getApi(), getArea()]);
  if (!area?.delivers) return null;
  const [days, prices] = await Promise.all([
    api.deliveryDays(area.warehouse.id).catch(() => []),
    api.prices().catch(() => null),
  ]);
  const next = nextTime(days);
  if (!next || !prices || area.km > prices.freeKm) return null;
  return (
    <div className={className}>
      <p className="flex items-center gap-2 whitespace-nowrap">
        <Icon name="van" />
        Next delivery {timeInSentence(next, new Date())}
      </p>
    </div>
  );
}
