'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo } from 'react';
import {
  LuArrowRight,
  LuLock,
  LuMinus,
  LuPlus,
  LuShieldCheck,
  LuShoppingBag,
  LuTrash2,
} from 'react-icons/lu';
import { FREE_SHIPPING_THRESHOLD_COP, MAX_QTY_PER_PRODUCT } from '@/data/products';
import { ProductArt } from '@/components/store/ProductArt';
import { Link } from '@/i18n/navigation';
import { useCart } from '@/lib/cart-store';
import { cn } from '@/lib/cn';
import { formatCop, priceCart } from '@/lib/pricing';
import { pickLocalized, type AppLocale } from '@/types/content';

/** Contenido completo del carrito: líneas editables y resumen del pedido. */
export function CartView() {
  const t = useTranslations('cart');
  const tCommon = useTranslations('common');
  const locale = useLocale() as AppLocale;
  const cart = useCart();

  const priced = useMemo(
    () => (cart.ready ? priceCart(cart.items) : null),
    [cart.items, cart.ready],
  );

  if (!cart.ready) {
    return (
      <div className="card grid min-h-72 place-items-center p-10 text-center" aria-busy="true">
        <div>
          <span
            aria-hidden="true"
            className="mx-auto block h-10 w-10 animate-spin rounded-full border-2 border-gold/25 border-t-gold"
          />
          <p className="mt-4 text-sm text-sand">{tCommon('loading')}</p>
        </div>
      </div>
    );
  }

  if (!priced || !priced.ok) {
    return (
      <div className="card mx-auto max-w-2xl px-6 py-14 text-center sm:px-10">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full border border-gold/30 bg-gold/10 text-gold">
          <LuShoppingBag aria-hidden="true" className="h-9 w-9" />
        </span>
        <h2 className="mt-6 font-display text-4xl leading-none tracking-[0.03em] text-cream sm:text-5xl">
          {t('emptyTitle')}
        </h2>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-sand">
          {t('emptyText')}
        </p>
        <Link href="/tienda" className="btn-gold mt-8">
          {t('emptyCta')}
          <LuArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const { order } = priced;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
      <div>
        <ul className="space-y-4">
          {order.lines.map((line) => {
            const { product, quantity } = line;
            const name = pickLocalized(product.name, locale);
            const href = `/tienda/${product.slug}`;

            return (
              <li key={product.id} className="card p-4 sm:p-5">
                <div className="flex gap-4 sm:gap-5">
                  <Link
                    href={href}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="block h-24 w-24 shrink-0 overflow-hidden rounded-2xl ring-1 ring-white/10 sm:h-28 sm:w-28"
                  >
                    {product.image ? (
                      <span className="relative block h-full w-full">
                        <Image
                          src={product.image}
                          alt=""
                          fill
                          sizes="112px"
                          className="object-cover"
                        />
                      </span>
                    ) : (
                      <ProductArt
                        kind={product.kind}
                        tone={product.tone}
                        label={name}
                        className="h-full w-full"
                      />
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[0.6rem] font-extrabold tracking-[0.2em] text-gold uppercase">
                          {tCommon('demoTag')}
                        </p>
                        <h2 className="mt-1.5 font-display text-2xl leading-none tracking-[0.03em] text-cream sm:text-3xl">
                          <Link href={href} className="transition hover:text-gold-soft">
                            {name}
                          </Link>
                        </h2>
                        <p className="mt-2 text-sm text-sand">
                          {formatCop(line.unitPriceCop, locale)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => cart.removeItem(product.id)}
                        aria-label={t('removeAria', { name })}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-sand transition hover:border-red-bright hover:bg-red/15 hover:text-cream"
                      >
                        <LuTrash2 aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center rounded-full border border-white/15 bg-ink/70">
                        <button
                          type="button"
                          onClick={() => cart.setQuantity(product.id, quantity - 1)}
                          disabled={quantity <= 1}
                          aria-label={t('decrease', { name })}
                          className="grid h-11 w-11 place-items-center rounded-full text-cream transition hover:text-gold disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <LuMinus aria-hidden="true" className="h-4 w-4" />
                        </button>
                        <span
                          role="status"
                          aria-live="polite"
                          aria-label={t('quantityAria', { name })}
                          className="min-w-8 text-center text-sm font-extrabold text-cream"
                        >
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => cart.setQuantity(product.id, quantity + 1)}
                          disabled={quantity >= MAX_QTY_PER_PRODUCT}
                          aria-label={t('increase', { name })}
                          className="grid h-11 w-11 place-items-center rounded-full text-cream transition hover:text-gold disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <LuPlus aria-hidden="true" className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="font-display text-[1.9rem] leading-none tracking-[0.03em] text-gold">
                        {formatCop(line.lineTotalCop, locale)}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="mt-5 text-xs leading-relaxed text-sand/70">
          {t('maxQtyNote', { max: MAX_QTY_PER_PRODUCT })}
        </p>
      </div>

      <aside className="card p-6 sm:p-7 lg:sticky lg:top-28">
        <h2 className="font-display text-3xl leading-none tracking-[0.03em] text-cream sm:text-4xl">
          {t('summary')}
        </h2>

        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-sand">{t('subtotal')}</dt>
            <dd className="font-bold text-cream">{formatCop(order.subtotalCop, locale)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-sand">{t('shipping')}</dt>
            <dd className="font-bold text-cream">
              {order.shippingCop === 0 ? t('shippingFree') : formatCop(order.shippingCop, locale)}
            </dd>
          </div>
          <div className="flex items-end justify-between gap-4 border-t border-white/10 pt-4">
            <dt className="text-base font-extrabold text-cream">{t('total')}</dt>
            <dd className="font-display text-[2.2rem] leading-none tracking-[0.03em] text-gold">
              {formatCop(order.totalCop, locale)}
            </dd>
          </div>
        </dl>

        {order.physical && order.shippingCop > 0 ? (
          <p className="mt-4 rounded-xl border border-gold/20 bg-gold/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-gold-soft">
            {t('freeShippingNote', { amount: formatCop(FREE_SHIPPING_THRESHOLD_COP, locale) })}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-3">
          <Link href="/tienda/checkout" className="btn-primary w-full">
            <LuLock aria-hidden="true" className="h-4 w-4" />
            {t('checkout')}
          </Link>
          <Link href="/tienda" className="btn-outline w-full">
            {t('continue')}
          </Link>
        </div>

        <p className="mt-6 flex items-center justify-center gap-2 text-xs font-semibold text-sand/80">
          <LuShieldCheck aria-hidden="true" className="h-4 w-4 text-gold" />
          {t('secure')}
        </p>
        <p
          className={cn(
            'mt-2 text-center text-[0.7rem] leading-relaxed text-sand/60',
          )}
        >
          {t('demoNote')}
        </p>
      </aside>
    </div>
  );
}
