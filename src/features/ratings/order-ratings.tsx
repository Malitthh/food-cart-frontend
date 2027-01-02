import type { OrderRatings as Ratings } from '@/api/platform-schemas';
import { RateForm } from './rate-form';

/** Under a delivered order: the store and the driver, side by side. */
export function OrderRatings({ orderId, ratings }: { orderId: string; ratings: Ratings }) {
  if (!ratings.allowed) return null;
  const { store, driver } = ratings;
  return (
    <section data-testid="rate-section" aria-labelledby="rate">
      <h2 id="rate" className="mb-4 text-title">
        Your review
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <RateForm key={`store ${store.own?.at}`} orderId={orderId} about="store" rated={store} />
        {driver && (
          <RateForm key={`driver ${driver.own?.at}`} orderId={orderId} about="driver" rated={driver} />
        )}
      </div>
    </section>
  );
}
