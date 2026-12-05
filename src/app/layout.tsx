import type { Metadata } from 'next';

import { SiteHeader } from '@/components/layout/site-header';

import { ScrollRestoration } from '@/components/ui/scroll-restoration';

import { SmoothScrollProvider } from '@/components/providers/smooth-scroll-provider';

import { siteConfig } from '@/data/site';

import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),

  title: {
    default: siteConfig.title,
    template: `%s — ${siteConfig.name}`,
  },

  description: siteConfig.description,

  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    type: 'website',
    url: siteConfig.url,
  },

  twitter: {
    card: 'summary_large_image',
    title: siteConfig.title,
    description: siteConfig.description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {/* Restore initial scroll position */}
        <ScrollRestoration />

        {/* Initialize global scrolling */}
        <SmoothScrollProvider />

        {/* Existing site navigation */}
        <SiteHeader />

        {/* Existing portfolio sections */}
        {children}
      </body>
    </html>
  );
}