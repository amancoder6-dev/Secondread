import type { Metadata } from 'next';
import { Source_Serif_4, Inter } from 'next/font/google';
import './globals.css';

const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  variable: '--font-source-serif',
  display: 'swap',
  weight: ['400', '600', '700'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Secondread — Know What Your AI-Built App Costs You',
  description:
    'Secondread reads your Lovable, Bolt, or Replit codebase and hands you a plain-English briefing on money drains, scaling ceilings, and contractor fixes.',
  icons: {
    icon: '/logo.svg',
    shortcut: '/logo.svg',
    apple: '/logo.svg',
  },
  openGraph: {
    title: 'Secondread — Know What Your AI-Built App Costs You',
    description:
      'Secondread reads your Lovable, Bolt, or Replit codebase and hands you a plain-English briefing you can act on today.',
    url: 'https://secondread.ai',
    siteName: 'Secondread',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Secondread — Know What Your AI-Built App Costs You',
    description:
      'Plain-English code audits for founders running apps built with Lovable, Bolt, or Replit.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${sourceSerif.variable} ${inter.variable} scroll-smooth`}>
      <body className="bg-[#FAFAF7] text-[#1C2321] font-sans antialiased selection:bg-[#1E6B4E]/15 selection:text-[#1E6B4E]" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
