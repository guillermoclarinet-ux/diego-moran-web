'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { LuCheck, LuMinus, LuPlus, LuShoppingBag } from 'react-icons/lu';
import { MAX_QTY_PER_PRODUCT } from '@/data/products';
import { useRouter } from '@/i18n/navigation';
import { useCart } from '@/lib/cart-store';
import { cn } from '@/lib/cn';
import { formatCop } from '@/lib/pricing';
import type { StoreProduct } from '@/lib/product-view';
import type { AppLocale } from '@/types/content';

type AddToCartPanelProps = {
  product: StoreProduct;
  locale: AppLocale;
};

/** Selector de cantidad y acciones de compra de la ficha de producto. */
export function AddToCartPanel({ product, locale }: AddToCartPanelProps) {
  const t = useTranslations('product');
  const tStore = useTranslations('store');
  const cart = useCart();
  const router = useRouter();

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function handleAdd() {
    cart.addItem(product.id, quantity);
    setAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 2600);
  }

  function handleBuyNow() {
    cart.addItem(product.id, quantity);
    router.push('/tienda/carrito');
  }

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div>
          <span id="product-quantity-label" className="field-label">
            {t('quantity')}
          </span>
          <div className="inline-flex items-center rounded-full border border-white/15 bg-ink/70">
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              disabled={quantity <= 1}
              aria-label={t('decreaseQuantity')}
              className="grid h-12 w-12 place-items-center rounded-full text-cream transition hover:text-gold disabled:cursor-not-allowed disabled:opacity-35"
            >
              <LuMinus aria-hidden="true" className="h-4 w-4" />
            </button>
            <output
              id="product-quantity"
              aria-labelledby="product-quantity-label"
              aria-live="polite"
              className="min-w-10 text-center text-base font-extrabold text-cream"
            >
              {quantity}
            </output>
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.min(MAX_QTY_PER_PRODUCT, value + 1))}
              disabled={quantity >= MAX_QTY_PER_PRODUCT}
              aria-label={t('increaseQuantity')}
              className="grid h-12 w-12 place-items-center rounded-full text-cream transition hover:text-gold disabled:cursor-not-allowed disabled:opacity-35"
            >
              <LuPlus aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <p className="text-sm text-sand sm:pb-3">
          {t('subtotalLabel')}:{' '}
          <span className="font-display text-2xl leading-none tracking-[0.03em] text-gold">
            {formatCop(product.priceCop * quantity, locale)}
          </span>
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleAdd}
          className={cn(
            'btn-primary flex-1',
            added && 'bg-gold text-ink shadow-none hover:bg-gold-soft',
          )}
        >
          {added ? (
            <>
              <LuCheck aria-hidden="true" className="h-4 w-4" />
              {tStore('added')}
            </>
          ) : (
            <>
              <LuShoppingBag aria-hidden="true" className="h-4 w-4" />
              {t('addToCart')}
            </>
          )}
        </button>
        <button type="button" onClick={handleBuyNow} className="btn-gold flex-1">
          {t('buyNow')}
        </button>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {added ? t('added') : ''}
      </p>
    </div>
  );
}
