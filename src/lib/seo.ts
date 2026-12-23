import type { Metadata } from 'next';
import { siteConfig } from '@/data/site';
import type { AppLocale } from '@/types/content';

function normalizeBaseUrl(value: string | undefined): string {
  const fallback = 'http://localhost:3000';
  if (!value) return fallback;

  try {
    const url = new URL(value);
    return url.origin;
  } catch {
    return fallback;
  }
}

export const siteUrl = normalizeBaseUrl(process.env.NEXT_PUBLIC_APP_URL);

/** Ruta pública sin prefijo de idioma para español y con /en para inglés. */
export function localizedPath(locale: AppLocale, path = '/'): string {
  const clean = path === '/' ? '' : `/${path.replace(/^\/+|\/+$/g, '')}`;

  if (locale === 'es') {
    return clean || '/';
  }

  return `/en${clean}`;
}

export function absoluteUrl(path = '/'): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${siteUrl}${normalized === '/' ? '' : normalized}`;
}

type PageMetadataInput = {
  locale: AppLocale;
  title: string;
  description: string;
  /** Ruta sin idioma, por ejemplo '/musica' o '/' */
  path?: string;
  noIndex?: boolean;
  /** Tipo de contenido para Open Graph */
  type?: 'website' | 'article' | 'product';
};

export function buildPageMetadata({
  locale,
  title,
  description,
  path = '/',
  noIndex = false,
  type = 'website',
}: PageMetadataInput): Metadata {
  const canonical = absoluteUrl(localizedPath(locale, path));
  const spanishUrl = absoluteUrl(localizedPath('es', path));
  const englishUrl = absoluteUrl(localizedPath('en', path));

  const ogImage = `${siteUrl}/api/og?locale=${locale}&title=${encodeURIComponent(title)}`;

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: {
      canonical,
      languages: {
        es: spanishUrl,
        en: englishUrl,
        'x-default': spanishUrl,
      },
    },
    openGraph: {
      type: type === 'product' ? 'website' : type,
      url: canonical,
      siteName: `${siteConfig.name} — ${siteConfig.nickname}`,
      title,
      description,
      locale: locale === 'es' ? 'es_CO' : 'en_US',
      alternateLocale: locale === 'es' ? ['en_US'] : ['es_CO'],
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}
