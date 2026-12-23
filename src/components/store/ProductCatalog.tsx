'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { ProductCategory } from '@/data/products';
import { ProductCard } from '@/components/store/ProductCard';
import { cn } from '@/lib/cn';
import type { StoreProduct } from '@/lib/product-view';
import type { AppLocale } from '@/types/content';

type ProductCatalogProps = {
  products: StoreProduct[];
  locale: AppLocale;
  className?: string;
};

type CategoryFilter = 'all' | ProductCategory;

const CATEGORIES: CategoryFilter[] = ['all', 'apparel', 'headwear', 'music'];

/** Catálogo con filtro por categoría (client-side, sin recargar la página). */
export function ProductCatalog({ products, locale, className }: ProductCatalogProps) {
  const t = useTranslations('store');
  const [active, setActive] = useState<CategoryFilter>('all');

  const counts = {
    all: products.length,
    apparel: products.filter((product) => product.category === 'apparel').length,
    headwear: products.filter((product) => product.category === 'headwear').length,
    music: products.filter((product) => product.category === 'music').length,
  } satisfies Record<CategoryFilter, number>;

  const visible =
    active === 'all' ? products : products.filter((product) => product.category === active);

  return (
    <div className={className}>
      <div
        role="group"
        aria-label={t('categoryLabel')}
        className="flex flex-wrap items-center gap-2.5"
      >
        {CATEGORIES.map((category) => {
          const selected = active === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={selected}
              onClick={() => setActive(category)}
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-[0.72rem] font-extrabold tracking-[0.12em] uppercase transition duration-300',
                selected
                  ? 'border-gold bg-gold text-ink shadow-[0_14px_30px_-14px_rgba(233,182,77,0.8)]'
                  : 'border-white/15 bg-white/[0.03] text-cream hover:border-gold/60 hover:text-gold-soft',
              )}
            >
              {t(`categories.${category}`)}
              <span
                aria-hidden="true"
                className={cn(
                  'grid h-5 min-w-5 place-items-center rounded-full px-1 text-[0.62rem] leading-none font-extrabold',
                  selected ? 'bg-ink/15 text-ink' : 'bg-white/10 text-sand',
                )}
              >
                {counts[category]}
              </span>
            </button>
          );
        })}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {t(`categories.${active}`)} — {visible.length}
      </p>

      <div key={active} className="mt-9 grid animate-fade-in gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} locale={locale} />
        ))}
      </div>
    </div>
  );
}
