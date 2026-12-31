import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Metadata } from 'next';
import Image from 'next/image';
import { readCredits } from '@/lib/credits';
import { pictureName } from '@/lib/pictures';

export const metadata: Metadata = { title: 'Photo credits' };

const FOLDER = '/pictures/';
/** "dishes/pumpkin-soup.webp" -> "Pumpkin soup". */
const nameOf = (file: string) => pictureName(file.slice(file.lastIndexOf('/') + 1, -'.webp'.length));

export default async function PhotoCreditsPage() {
  const credits = readCredits(await readFile(join(process.cwd(), 'public/pictures/CREDITS.md'), 'utf8'));
  return (
    <div className="wrap pt-8">
      <h1 className="text-title">Photo credits</h1>
      <p className="mt-2 max-w-prose text-lg text-ink-soft">
        Thank you to the people who took these photos and let others use them. Each photo keeps its own
        licence.
      </p>
      <ul className="mt-8 grid gap-x-12 gap-y-6 lg:grid-cols-2">
        {credits.map(({ file, original, by, licence, changes }) => (
          <li key={file} className="flex gap-4">
            <Image
              src={new URL(file, `https://shop${FOLDER}`).pathname}
              alt=""
              width={72}
              height={72}
              className="size-18 shrink-0 rounded-md bg-tile object-contain"
            />
            <div className="min-w-0 wrap-anywhere">
              <h2 className="font-text text-base font-semibold">{nameOf(file)}</h2>
              <p>
                <a href={original.href} className="text-primary underline">
                  {original.text}
                </a>{' '}
                by {by},{' '}
                <a href={licence.href} className="text-primary underline">
                  {licence.text}
                </a>
              </p>
              <p className="text-[0.9375rem] text-ink-soft">Changed: {changes}.</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
