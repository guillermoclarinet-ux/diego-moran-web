import type { MetadataRoute } from 'next';
import { products } from '@/data/products';
import { absoluteUrl, localizedPath } from '@/lib/seo';
import type { AppLocale } from '@/types/content';

type StaticEntry = {
  path: string;
  priority: number;
  changeFrequency: 'weekly' | 'monthly' | 'yearly';
};

const STATIC_PAGES: StaticEntry[] = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/biografia', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/musica', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/videos', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/galeria', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/tienda', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/contacto', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/privacidad', priority: 0.2, changeFrequency: 'yearly' },
];

const LOCALES: AppLocale[] = ['es', 'en'];

/**
 * Sitemap bilingüe con alternates (es / en). No incluye carrito, checkout,
 * confirmación ni demo, que son pantallas de flujo y están marcadas noindex.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const entries: MetadataRoute.Sitemap = [];

  function addPath(path: string, priority: number, changeFrequency: StaticEntry['changeFrequency']) {
    const languages = {
      es: absoluteUrl(localizedPath('es', path)),
      en: absoluteUrl(localizedPath('en', path)),
    };

    for (const locale of LOCALES) {
      entries.push({
        url: languages[locale],
        lastModified,
        changeFrequency,
        priority: locale === 'es' ? priority : Math.max(0.1, Number((priority - 0.1).toFixed(1))),
        alternates: { languages },
      });
    }
  }

  for (const page of STATIC_PAGES) {
    addPath(page.path, page.priority, page.changeFrequency);
  }

  for (const product of products) {
    addPath(`/tienda/${product.slug}`, 0.5, 'weekly');
  }

  return entries;
}
