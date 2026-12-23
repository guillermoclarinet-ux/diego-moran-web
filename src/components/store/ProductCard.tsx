'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { LuArrowRight, LuCheck, LuShoppingBag } from 'react-icons/lu';
import { ProductArt } from '@/components/store/ProductArt';
import { Link } from '@/i18n/navigation';
import { useCart } from '@/lib/cart-store';
import { cn } from '@/lib/cn';
import { formatCop } from '@/lib/pricing';
import type { StoreProduct } from '@/lib/product-view';
import type { AppLocale } from '@/types/content';

type ProductCardProps = {
  product: StoreProduct;
  locale: AppLocale;
  className?: string;
};

/** Tarjeta de producto del catálogo, con añadido rápido al carrito. */
export function ProductCard({ product, locale, className }: ProductCardProps) {
  const t = useTranslations('store');
  const tCommon = useTranslations('common');
  const tProduct = useTranslations('product');
  const cart = useCart();
  const [added, setAdded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function handleAdd() {
    cart.addItem(product.id, 1);
    setAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 2200);
  }

  const productHref = `/tienda/${product.slug}`;

  return (
    <article
      className={cn(
        'card group flex h-full flex-col overflow-hidden p-3 transition duration-300 hover:-translate-y-1 hover:border-gold/40',
        className,
      )}
    >
      <Link
        href={productHref}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block overflow-hidden rounded-[1.35rem]"
      >
        {product.image ? (
          <div className="relative aspect-square w-full overflow-hidden">
            <Image
              src={product.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
              className="object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          </div>
        ) : (
          <ProductArt
            kind={product.kind}
            tone={product.tone}
            label={product.name}
            tag={tCommon('demoTag')}
            className="aspect-square w-full transition duration-500 group-hover:scale-[1.03]"
          />
        )}
      </Link>

      <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
        <p className="text-[0.62rem] font-extrabold tracking-[0.2em] text-gold uppercase">
          {tProduct(`category.${product.category}`)} · {tCommon('demoTag')}
        </p>
        <h3 className="mt-2 font-display text-[1.7rem] leading-none tracking-[0.035em] text-cream">
          <Link href={productHref} className="transition hover:text-gold-soft">
            {product.name}
          </Link>
        </h3>
        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-sand">
          {product.shortDescription}
        </p>

        <p className="mt-4 font-display text-[2rem] leading-none tracking-[0.03em] text-gold">
          {formatCop(product.priceCop, locale)}
        </p>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={handleAdd}
            className={cn(
              'btn-primary min-w-0 flex-1 px-3 text-[0.68rem] tracking-[0.1em]',
              added && 'bg-gold text-ink shadow-none hover:bg-gold-soft',
            )}
          >
            {added ? (
              <>
                <LuCheck aria-hidden="true" className="h-4 w-4" />
                {t('added')}
              </>
            ) : (
              <>
                <LuShoppingBag aria-hidden="true" className="h-4 w-4" />
                {t('addToCart')}
              </>
            )}
          </button>
          <Link
            href={productHref}
            aria-label={`${t('viewProduct')}: ${product.name}`}
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 text-cream transition duration-300 hover:border-gold hover:text-gold"
          >
            <LuArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        <span className="sr-only" role="status" aria-live="polite">
          {added ? `${product.name} — ${t('added')}` : ''}
        </span>
      </div>
    </article>
  );
}
