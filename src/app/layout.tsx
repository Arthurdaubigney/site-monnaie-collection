import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Fraunces, Inter } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { TallyProvider } from '@/components/TallyForm';
import { MobileCta } from '@/components/MobileCta';
import { GlassFx } from '@/components/GlassFx';
import { SITE_NAME, SITE_URL, organizationJsonLd } from '@/lib/seo';

const display = Fraunces({ subsets: ['latin'], variable: '--font-display', display: 'swap', axes: ['opsz'] });
const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — Cote et valeur des monnaies et billets`, template: `%s | ${SITE_NAME}` },
  description:
    'Catalogue des pièces et billets : pièces et billets français, euros rares, monnaies de voyage, or et argent. Prix réels constatés en vente, sources vérifiables, estimation gratuite.',
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
  openGraph: { type: 'website', locale: 'fr_FR', siteName: SITE_NAME },
};
export const viewport: Viewport = { themeColor: '#040a18', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${sans.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
        <div className="bg" aria-hidden="true"><i className="blob b1" /><i className="blob b2" /><i className="blob b3" /></div>
        <a className="skip" href="#contenu">Aller au contenu</a>
        <TallyProvider>
          <Header />
          <main id="contenu">{children}</main>
          <Footer />
          <MobileCta />
          <GlassFx />
        </TallyProvider>
      </body>
    </html>
  );
}
