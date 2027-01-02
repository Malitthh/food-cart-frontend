import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BRAND } from '@/lib/brand';
import { Logo } from '@/ui/logo';
import harvest from '../../../public/photos/harvest.webp';

/** Signing in happens beside a full table of food, so the page still belongs to a food shop. */
export default function SignLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid flex-1 lg:grid-cols-[1fr_1.1fr]">
      <main data-testid="main" id="content" className="flex flex-col px-6 py-8 sm:px-12">
        <Link data-testid="logo-link" href="/" aria-label={`${BRAND}, home`} className="w-fit rounded-sm">
          <Logo className="h-12 w-auto" />
        </Link>
        <div className="m-auto w-full max-w-sm py-10">{children}</div>
      </main>
      <div className="relative hidden lg:block">
        <Image src={harvest} alt="" fill preload sizes="55vw" className="object-cover" />
      </div>
    </div>
  );
}
