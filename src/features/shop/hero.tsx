import Image from 'next/image';
import { ButtonLink } from '@/ui/button';
import market from '../../../public/photos/market.webp';

/** Short on purpose: food with a price has to be on the first screen, under it. */
export function Hero() {
  return (
    <section className="grid bg-brand text-on-brand md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col items-start justify-center py-5 pr-6 pl-[max(clamp(1rem,4vw,2.5rem),calc(50vw-39.5rem))] md:py-8">
        <h1 className="text-display">Fresh food, brought to your door</h1>
        <p className="mt-2 max-w-sm">Order today and pay in cash when it arrives.</p>
        <ButtonLink href="/products" look="light" className="mt-4 max-sm:hidden">
          See all food
        </ButtonLink>
      </div>
      {/* On a wide screen the words set the height and the photograph fills it. */}
      <div className="relative">
        <Image
          src={market}
          alt=""
          preload
          sizes="(min-width: 768px) 58vw, 100vw"
          className="h-24 w-full object-cover md:absolute md:inset-0 md:h-full"
        />
      </div>
    </section>
  );
}
