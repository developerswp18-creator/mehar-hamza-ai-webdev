import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import { SITE_KEYWORDS, siteUrl } from '@/lib/site';
import './globals.css';

const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

const TITLE = 'Mehar Hamza — Full-Stack Web Developer & AI Engineer (FDE)';
const DESCRIPTION =
  'Mehar Hamza is a Full-Stack Web Developer & AI Engineer and Forward Deployed Engineer specialising in Generative AI, RAG and Anthropic Claude ecosystems.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: TITLE, template: '%s | Mehar Hamza' },
  description: DESCRIPTION,
  applicationName: 'Mehar Hamza Portfolio',
  keywords: SITE_KEYWORDS,
  authors: [{ name: 'Mehar Hamza', url: siteUrl() }],
  creator: 'Mehar Hamza',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'profile',
    url: '/',
    siteName: 'Mehar Hamza',
    title: TITLE,
    description: DESCRIPTION,
    locale: 'en_US',
    firstName: 'Mehar',
    lastName: 'Hamza',
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  category: 'technology',
};

export const viewport: Viewport = {
  themeColor: '#050505',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
