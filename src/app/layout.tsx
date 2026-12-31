import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { BasketProvider } from '@/features/basket/provider';
import { FIRST_PAINT_SCRIPT } from '@/features/layout/first-paint';
import { BRAND } from '@/lib/brand';
import { ToastProvider } from '@/ui/toast';
import '@/styles/globals.css';

const yaldevi = localFont({ src: '../fonts/yaldevi.woff2', weight: '200 700', variable: '--font-yaldevi' });
const figtree = localFont({ src: '../fonts/figtree.woff2', weight: '300 900', variable: '--font-figtree' });

export const metadata: Metadata = {
  title: { default: `${BRAND}: fresh food, brought to your door`, template: `%s | ${BRAND}` },
  description: 'Order fruit, vegetables, dairy and rice online and pay in cash at your door.',
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#16181a' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The theme script changes this element before React starts.
    <html lang="en" className={`${yaldevi.variable} ${figtree.variable}`} suppressHydrationWarning>
      <body>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed text of our own, no input in it */}
        <script dangerouslySetInnerHTML={{ __html: FIRST_PAINT_SCRIPT }} />
        <a href="#content" className="sr-only z-50 bg-surface p-3 focus:not-sr-only focus:fixed">
          Skip to the content
        </a>
        <ToastProvider>
          <BasketProvider>{children}</BasketProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
