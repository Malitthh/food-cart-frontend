import { getApi } from '@/api/server';
import { nextTime, timeInSentence } from '@/lib/delivery';
import { Icon } from '@/ui/icon';

/** When the food could be at the door. Without an answer from the back end, or a free place, it is simply not there. */
export async function NextDelivery({ className }: { className?: string }) {
  const days = await (await getApi()).deliveryDays().catch(() => []);
  const next = nextTime(days);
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
