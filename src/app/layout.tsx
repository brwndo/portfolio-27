import type {Metadata, Viewport} from 'next';
import {GeistSans} from 'geist/font/sans';
import {GeistMono} from 'geist/font/mono';
import './globals.css';
import {Providers} from './providers';
import {mediaUrl} from '@/lib/media';
import {colorModeScript} from '@/components/site/colorMode';

export const metadata: Metadata = {
  metadataBase: new URL('https://brawndo.xyz'),
  title: {default: 'Brandon Arthur', template: '%s · Brandon Arthur'},
  description: 'Brandon Arthur, forward deployed designer in Boulder, CO. Products, shaped by brand.',
  openGraph: {type: 'website', siteName: 'Brandon Arthur'},
};

export const viewport: Viewport = {
  themeColor: [
    {media: '(prefers-color-scheme: dark)', color: '#0a0a0a'},
    {media: '(prefers-color-scheme: light)', color: '#f4f4f2'},
  ],
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" data-theme="dark" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href={new URL(mediaUrl('')).origin} crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{__html: colorModeScript}} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
