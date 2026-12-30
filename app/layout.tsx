import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { ADDRESS } from '@/lib/address';
import { GROUND, THEME_SCRIPT } from '@/lib/theme';
import './globals.css';

const description =
  'A small macOS menu bar app that scrolls a page for you and joins it into one tall screenshot. Native, open source, and it never uses the network.';

export const metadata: Metadata = {
  // Makes full addresses of the paths here and in the pages. A canonical address goes in each page,
  // because the 404 page would get one from here too.
  metadataBase: new URL(ADDRESS),
  title: 'Jhotpot: Screenshots of whole pages, for macOS',
  description,
  icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
  openGraph: {
    title: 'Jhotpot: The whole page, in one screenshot',
    description: 'A small, native, open-source macOS menu bar app.',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { color: GROUND.light, media: '(prefers-color-scheme: light)' },
    { color: GROUND.dark, media: '(prefers-color-scheme: dark)' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The script below may add an attribute before React starts.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="preload" href="/fonts/anek-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
        <noscript>
          <link rel="stylesheet" href="/no-js.css" />
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
