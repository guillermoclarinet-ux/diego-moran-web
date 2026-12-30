import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { LuArrowLeft, LuInfo } from 'react-icons/lu';
import { DemoPayment } from '@/components/store/DemoPayment';
import { StoreUnderConstruction } from '@/components/store/StoreUnderConstruction';
import { PageHero } from '@/components/ui/PageHero';
import { getProductById } from '@/data/products';
import { storeConfig } from '@/data/site';
import { Link } from '@/i18n/navigation';
import { resolveLocale } from '@/i18n/resolve-locale';
import { getOrder } from '@/lib/orders';
import { formatCop } from '@/lib/pricing';
import { buildPageMetadata, localizedPath } from '@/lib/seo';
import { pickLocalized } from '@/types/content';

type DemoPageProps = {
  params: Promise<{ locale: string; reference: string }>;
};

export const dynamic = 'force-dynamic';

const REFERENCE_PATTERN = /^DM-[A-Z0-9-]{4,40}$/;

export async function generateMetadata({ params }: DemoPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'meta.demo' });

  return buildPageMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/tienda',
    noIndex: true,
  });
}

export default async function DemoPage({ params }: DemoPageProps) {
  const { locale: rawLocale, reference: rawReference } = await params;
  const locale = resolveLocale(rawLocale);

  if (storeConfig.underConstruction) {
    return <StoreUnderConstruction locale={locale} />;
  }

  const reference = rawReference.trim().toUpperCase();

  if (!REFERENCE_PATTERN.test(reference)) notFound();

  const t = await getTranslations({ locale, namespace: 'demo' });
  const tCheckout = await getTranslations({ locale, namespace: 'checkout' });
  const tCart = await getTranslations({ locale, namespace: 'cart' });
  const tConfirmation = await getTranslations({ locale, namespace: 'confirmation' });

  const order = getOrder(reference);

  // Un pedido real de Wompi o una simulación ya resuelta nunca se muestran aquí.
  if (order && (order.mode !== 'demo' || order.status === 'DEMO_APPROVED' || order.status === 'DEMO_DECLINED')) {
    redirect(localizedPath(locale, `/tienda/confirmacion/${reference}`));
  }

  if (!order) {
    return (
      <>
        <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('text')} />
        <section className="section">
          <div className="container-site">
            <div className="card mx-auto max-w-xl p-8 text-center sm:p-10">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-gold/30 bg-gold/10 text-gold">
                <LuInfo aria-hidden="true" className="h-7 w-7" />
              </span>
              <p className="mt-5 text-base leading-relaxed text-sand">{t('noOrder')}</p>
              <Link href="/tienda" className="btn-gold mt-7">
                {tConfirmation('backStore')}
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  const lines = order.items.map((item) => {
    const product = getProductById(item.productId);
    return {
      id: item.productId,
      name: product ? pickLocalized(product.name, locale) : item.productId,
      quantity: item.quantity,
      lineTotalCop: item.lineTotalCop,
    };
  });

  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('text')} />

      <section className="section">
        <div className="container-site grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div className="card p-6 sm:p-8">
            <h2 className="font-display text-3xl leading-none tracking-[0.03em] text-cream sm:text-4xl">
              {t('orderSummary')}
            </h2>
            <p className="mt-2 text-xs font-bold tracking-[0.16em] text-sand/70 uppercase">
              {tConfirmation('reference')}: {order.reference}
            </p>

            <ul className="mt-5 divide-y divide-white/10">
              {lines.map((line) => (
                <li key={line.id} className="flex items-start justify-between gap-4 py-3 first:pt-0">
                  <div className="min-w-0">
                    <p className="text-sm leading-snug font-bold text-cream">{line.name}</p>
                    <p className="mt-1 text-xs text-sand/70">× {line.quantity}</p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-cream">
                    {formatCop(line.lineTotalCop, locale)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-3 space-y-3 border-t border-white/10 pt-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-sand">{tCheckout('subtotal')}</dt>
                <dd className="font-bold text-cream">{formatCop(order.subtotalCop, locale)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-sand">{tCheckout('shipping')}</dt>
                <dd className="font-bold text-cream">
                  {order.shippingCop === 0
                    ? tCart('shippingFree')
                    : formatCop(order.shippingCop, locale)}
                </dd>
              </div>
              <div className="flex items-end justify-between gap-4 border-t border-white/10 pt-4">
                <dt className="text-base font-extrabold text-cream">{tCheckout('total')}</dt>
                <dd className="font-display text-[2.2rem] leading-none tracking-[0.03em] text-gold">
                  {formatCop(order.totalCop, locale)}
                </dd>
              </div>
            </dl>
          </div>

          <aside className="card p-6 sm:p-8 lg:sticky lg:top-28">
            <DemoPayment reference={order.reference} totalLabel={formatCop(order.totalCop, locale)} />
            <Link href="/tienda/carrito" className="btn-outline mt-5 w-full">
              <LuArrowLeft aria-hidden="true" className="h-4 w-4" />
              {t('back')}
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
