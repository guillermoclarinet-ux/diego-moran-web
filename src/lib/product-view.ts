import type { Product, ProductCategory, ProductFormat, ProductKind } from '@/data/products';
import { pickLocalized, type AppLocale, type ArtTone } from '@/types/content';

/** Producto con los textos ya resueltos en el idioma activo (seguro para componentes cliente). */
export type StoreProduct = {
  id: string;
  slug: string;
  category: ProductCategory;
  kind: ProductKind;
  format: ProductFormat;
  name: string;
  shortDescription: string;
  description: string;
  details: string[];
  priceCop: number;
  tone: ArtTone;
  image: string | null;
  featured: boolean;
};

export function toStoreProduct(product: Product, locale: AppLocale): StoreProduct {
  return {
    id: product.id,
    slug: product.slug,
    category: product.category,
    kind: product.kind,
    format: product.format,
    name: pickLocalized(product.name, locale),
    shortDescription: pickLocalized(product.shortDescription, locale),
    description: pickLocalized(product.description, locale),
    details: product.details[locale] ?? product.details.es,
    priceCop: product.priceCop,
    tone: product.tone,
    image: product.image,
    featured: product.featured,
  };
}
