import type {Metadata} from 'next';
import './globals.css';
import {Providers} from './providers';
import {colorModeScript} from '@/components/site/colorMode';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.brawndo.xyz'),
  title: {default: 'Brandon Roth', template: '%s · Brandon Roth'},
  description: 'Portfolio',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{__html: colorModeScript}} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
