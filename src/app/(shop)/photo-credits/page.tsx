import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Metadata } from 'next';
import Image from 'next/image';
import { type Credit, readCredits, readFarmCredits } from '@/lib/credits';
import { pictureName } from '@/lib/pictures';

export const metadata: Metadata = { title: 'Photo credits' };

const FOLDER = '/pictures/';
/** "dishes/pumpkin-soup.webp" -> "Pumpkin soup". */
const nameOf = (file: string) => pictureName(file.slice(file.lastIndexOf('/') + 1, -'.webp'.length));

const list = (name: string) => readFile(join(process.cwd(), 'public/pictures', name), 'utf8');

function Source({ original, by, licence }: Pick<Credit, 'original' | 'by' | 'licence'>) {
  return (
    <p>
      <a data-testid="credit-original" href={original.href} className="text-primary underline">
        {original.text}
      </a>{' '}
      by {by},{' '}
      <a data-testid="credit-licence" href={licence.href} className="text-primary underline">
        {licence.text}
      </a>
    </p>
  );
}

export default async function PhotoCreditsPage() {
  const [credits, farms] = await Promise.all([list('CREDITS.md'), list('CREDITS-FARMS.md')]);
  return (
    <div className="wrap pt-8">
      <h1 id="page-title" data-testid="page-title" className="text-title">
        Photo credits
      </h1>
      <p className="mt-2 max-w-prose text-lg text-ink-soft">
        Thank you to the people who took these photos and let others use them. Each photo keeps its own
        licence.
      </p>
      <ul data-testid="credit-list" className="mt-8 grid gap-x-12 gap-y-6 lg:grid-cols-2">
        {readCredits(credits).map((credit) => (
          <li data-testid="credit" key={credit.file} className="credit flex gap-4">
            <Image
              src={new URL(credit.file, `https://shop${FOLDER}`).pathname}
              alt=""
              width={72}
              height={72}
              className="size-18 shrink-0 rounded-md bg-tile object-contain"
            />
            <div className="min-w-0 wrap-anywhere">
              <h2 className="font-text text-base font-semibold">{nameOf(credit.file)}</h2>
              <Source {...credit} />
              <p className="text-[0.9375rem] text-ink-soft">Changed: {credit.changes}.</p>
            </div>
          </li>
        ))}
      </ul>
      <section data-testid="farms-section" aria-labelledby="farms" className="mt-14">
        <h2 id="farms" className="text-title">
          Farms
        </h2>
        <p className="mt-2 max-w-prose text-lg text-ink-soft">
          Our farms are invented. The photos show real places that have nothing to do with Freshbee.
        </p>
        <ul data-testid="farm-credit-list" className="mt-6 grid gap-x-12 gap-y-6 lg:grid-cols-2">
          {readFarmCredits(farms).map((credit) => (
            <li data-testid="farm-credit" key={credit.file} className="farm-credit min-w-0 wrap-anywhere">
              <h3 className="font-text text-base font-semibold">{credit.caption}</h3>
              <Source {...credit} />
              <p className="text-[0.9375rem] text-ink-soft">
                Taken in: {credit.place}. Changed: {credit.changes}.
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
