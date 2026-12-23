import { localizedPath, siteUrl } from '@/lib/seo';
import type { StoreProduct } from '@/lib/product-view';
import type { AppLocale } from '@/types/content';

type ProductJsonLdProps = {
  product: StoreProduct;
  locale: AppLocale;
};

const CATEGORY_LABEL: Record<AppLocale, Record<StoreProduct['category'], string>> = {
  es: { apparel: 'Camisetas', headwear: 'Gorras', music: 'Música' },
  en: { apparel: 'T-shirts', headwear: 'Caps', music: 'Music' },
};

/**
 * Datos estructurados schema.org Product para la ficha de cada producto.
 * Los productos actuales son de ejemplo; al reemplazar el catálogo por el
 * oficial, esta marca sigue funcionando sin cambios.
 */
export function ProductJsonLd({ product, locale }: ProductJsonLdProps) {
  const url = `${siteUrl}${localizedPath(locale, `/tienda/${product.slug}`)}`;

  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription,
    sku: product.id,
    category: CATEGORY_LABEL[locale][product.category],
    brand: { '@type': 'Brand', name: 'Diego Morán' },
    url,
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'COP',
      price: String(product.priceCop),
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}
