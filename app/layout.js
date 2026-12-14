import { Bricolage_Grotesque } from 'next/font/google';
import Script from 'next/script';
import Header from '@/components/Header';
import { SITE_URL } from '@/lib/site';
import './globals.css';

// One family for everything: heavy and tight for headlines, regular for UI.
const bricolage = Bricolage_Grotesque({ variable: '--font-bricolage', subsets: ['latin'] });

const description =
  'Free chess against Stockfish bots (300 to 2700 Elo) where every blunder, fork and checkmate plays a meme on the board. No sign-up. Play a bot or send a friend a link.';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Meme Chess: play chess vs Stockfish, every blunder gets a meme', template: '%s · Meme Chess' },
  description,
  openGraph: { title: 'Meme Chess', description, type: 'website', siteName: 'Meme Chess' },
  twitter: { card: 'summary_large_image' },
};

export const viewport = { themeColor: '#f6f7f9' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={bricolage.variable}>
      <body className="min-h-dvh bg-bg">
        <Header />
        <main>{children}</main>
        {/* Vercel Web Analytics: cookieless visit counts, served from this site; it also counts client-side page changes */}
        {process.env.NODE_ENV === 'production' && <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />}
      </body>
    </html>
  );
}
