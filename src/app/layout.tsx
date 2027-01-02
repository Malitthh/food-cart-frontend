import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';
import { NONCE_HEADER } from '@/api/session';
import { isEasy } from '@/features/easy/server';
import { EASY } from '@/features/easy/view';
import { FIRST_PAINT_SCRIPT } from '@/features/layout/first-paint';
import { BRAND } from '@/lib/brand';
import { ToastProvider } from '@/ui/toast';
import '@/styles/globals.css';

const yaldevi = localFont({ src: '../fonts/yaldevi.woff2', weight: '200 700', variable: '--font-yaldevi' });
const figtree = localFont({ src: '../fonts/figtree.woff2', weight: '300 900', variable: '--font-figtree' });

export const metadata: Metadata = {
  title: { default: `${BRAND}: fresh food, brought to your door`, template: `%s | ${BRAND}` },
  description: 'Fresh food and menus from farms around Brisbane. Order online and pay in cash at your door.',
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#16181a' },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const nonce = (await headers()).get(NONCE_HEADER) ?? undefined;
  const view = (await isEasy()) ? EASY : undefined;
  return (
    // The theme script changes this element before React starts.
    <html
      lang="en"
      data-view={view}
      className={`${yaldevi.variable} ${figtree.variable}`}
      suppressHydrationWarning
    >
      <body>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed text of our own, no input in it */}
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: FIRST_PAINT_SCRIPT }} />
        <a
          data-testid="skip-link"
          href="#content"
          className="sr-only z-50 bg-surface p-3 focus:not-sr-only focus:fixed"
        >
          Skip to the content
        </a>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
