import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { TallyProvider } from '@/components/TallyForm';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — Adjudications & estimations numismatiques`, template: `%s | ${SITE_NAME}` },
  description:
    'Archives d’adjudications numismatiques : pièces et billets français, euros rares, monnaies de voyage, or et argent. Prix réels constatés en vente, sources vérifiables, estimation gratuite.',
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'fr_FR', siteName: SITE_NAME },
};
export const viewport: Viewport = { themeColor: '#0f1e36', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <a className="skip" href="#contenu">Aller au contenu</a>
        <TallyProvider>
          <Header />
          <main id="contenu">{children}</main>
          <Footer />
        </TallyProvider>
      </body>
    </html>
  );
}
