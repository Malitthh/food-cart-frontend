import Image from 'next/image';
import { NextDelivery } from '@/features/delivery/next-delivery';
import { ButtonLink } from '@/ui/button';
import vegetables from '../../../public/photos/vegetables.webp';

/** The words stand on the dark wood of the photo. The shade in its own colour keeps them readable on every width. */
export function Hero() {
  return (
    <section className="relative isolate bg-[#1a0e14] text-white">
      <Image
        src={vegetables}
        alt=""
        fill
        preload
        sizes="100vw"
        className="-z-10 object-cover object-[62%_62%]"
      />
      <div aria-hidden="true" className="hero-shade absolute inset-0 -z-10" />
      <div className="wrap flex min-h-95 flex-col items-start justify-end py-6 md:min-h-110 md:justify-center">
        <h1 className="text-display">
          Fresh food,
          <br />
          brought to
          <br />
          your door
        </h1>
        <p className="mt-2.5 max-w-sm text-[1.0625rem] leading-snug md:mt-4 md:text-[1.1875rem]">
          Fruit, fish, meat, spices, or a whole menu. Choose a time, and we bring it.
        </p>
        <NextDelivery className="mt-2 font-semibold min-[100rem]:hidden" />
        <ButtonLink href="/products" look="accent" className="mt-4.5 min-h-13 px-7 md:mt-6.5">
          Start shopping
        </ButtonLink>
      </div>
    </section>
  );
}
