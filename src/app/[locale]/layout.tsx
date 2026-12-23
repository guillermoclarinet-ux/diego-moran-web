import type { Metadata, Viewport } from 'next';
import { Bebas_Neue, Manrope } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { EntryMusic } from '@/components/layout/EntryMusic';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { siteConfig } from '@/data/site';
import { routing } from '@/i18n/routing';
import { resolveLocale } from '@/i18n/resolve-locale';
import { absoluteUrl, localizedPath, siteUrl } from '@/lib/seo';
import '../globals.css';

const bebasNeue = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bebas',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#080607',
  colorScheme: 'dark',
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type LayoutProps = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Pick<LayoutProps, 'params'>): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'meta.home' });

  const canonical = absoluteUrl(localizedPath(locale, '/'));
  const spanishUrl = absoluteUrl(localizedPath('es', '/'));
  const englishUrl = absoluteUrl(localizedPath('en', '/'));
  const ogImage = `${siteUrl}/api/og?locale=${locale}`;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: t('title'),
      template: '%s',
    },
    description: t('description'),
    applicationName: 'Diego Morán',
    authors: [{ name: 'Diego Morán' }, { name: 'We Are Ibanez SAS' }],
    creator: 'We Are Ibanez SAS',
    publisher: 'Diego Morán',
    alternates: {
      canonical,
      languages: {
        es: spanishUrl,
        en: englishUrl,
        'x-default': spanishUrl,
      },
    },
    openGraph: {
      type: 'website',
      url: canonical,
      siteName: 'Diego Morán — El Salsero Colombiano',
      title: t('title'),
      description: t('description'),
      locale: locale === 'es' ? 'es_CO' : 'en_US',
      alternateLocale: locale === 'es' ? ['en_US'] : ['es_CO'],
      images: [{ url: ogImage, width: 1200, height: 630, alt: t('title') }],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
      images: [ogImage],
    },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const messages = await getMessages();
  const tCommon = await getTranslations({ locale, namespace: 'common' });
  const song = siteConfig.entrySong;
  const songSrc = song.audioFile ?? song.previewUrl;

  return (
    <html lang={locale} className={`${bebasNeue.variable} ${manrope.variable}`}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <a href="#contenido" className="skip-link">
            {tCommon('skipToContent')}
          </a>
          <div className="flex min-h-svh flex-col">
            <Header />
            <main id="contenido" className="flex-1">
              {children}
            </main>
            <Footer />
            <EntryMusic
              src={songSrc}
              title={song.title}
              artist={song.artist}
              volume={song.volume}
            />
            <WhatsAppButton />
          </div>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
