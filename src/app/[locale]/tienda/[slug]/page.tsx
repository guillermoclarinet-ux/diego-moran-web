import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { LuArrowLeft, LuInfo, LuShieldCheck, LuTruck } from 'react-icons/lu';
import { AddToCartPanel } from '@/components/store/AddToCartPanel';
import { ProductArt } from '@/components/store/ProductArt';
import { ProductCard } from '@/components/store/ProductCard';
import { StoreUnderConstruction } from '@/components/store/StoreUnderConstruction';
import { ProductJsonLd } from '@/components/seo/ProductJsonLd';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { getProductBySlug, products } from '@/data/products';
import { storeConfig } from '@/data/site';
import { Link } from '@/i18n/navigation';
import { resolveLocale } from '@/i18n/resolve-locale';
import { formatCop } from '@/lib/pricing';
import { toStoreProduct } from '@/lib/product-view';
import { buildPageMetadata } from '@/lib/seo';

type ProductPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  if (storeConfig.underConstruction) {
    const tMeta = await getTranslations({ locale, namespace: 'meta.store' });
    return buildPageMetadata({
      locale,
      title: tMeta('title'),
      description: tMeta('description'),
      path: '/tienda',
    });
  }

  const product = getProductBySlug(slug);

  if (!product) {
    const tMeta = await getTranslations({ locale, namespace: 'meta.store' });
    return buildPageMetadata({
      locale,
      title: tMeta('title'),
      description: tMeta('description'),
      path: '/tienda',
    });
  }

  const view = toStoreProduct(product, locale);

  return buildPageMetadata({
    locale,
    title: `${view.name} | Diego Morán`,
    description: view.shortDescription,
    path: `/tienda/${product.slug}`,
    type: 'product',
  });
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);

  if (storeConfig.underConstruction) {
    return <StoreUnderConstruction locale={locale} />;
  }

  const product = getProductBySlug(slug);

  if (!product) notFound();

  const t = await getTranslations({ locale, namespace: 'product' });
  const tStore = await getTranslations({ locale, namespace: 'store' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });

  const view = toStoreProduct(product, locale);
  const related = products
    .filter((candidate) => candidate.id !== product.id)
    .sort(
      (a, b) => Number(b.category === product.category) - Number(a.category === product.category),
    )
    .slice(0, 3)
    .map((candidate) => toStoreProduct(candidate, locale));

  return (
    <>
      <ProductJsonLd product={view} locale={locale} />

      <section className="warm-stage relative overflow-hidden border-b border-white/10">
        <div aria-hidden="true" className="pattern-grid absolute inset-0 opacity-30" />
        <div
          aria-hidden="true"
          className="absolute -top-24 right-[-4rem] h-80 w-80 rounded-full bg-red/20 blur-[100px]"
        />

        <div className="container-site relative py-10 sm:py-14 lg:py-16">
          <Link href="/tienda" className="text-link">
            <LuArrowLeft aria-hidden="true" className="h-4 w-4" />
            {t('back')}
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:items-start lg:gap-14">
            <div className="relative mx-auto w-full max-w-xl">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[2.4rem] border border-gold/25"
              />
              <div className="relative overflow-hidden rounded-[2rem] shadow-[0_45px_90px_-40px_rgba(0,0,0,0.95)] ring-1 ring-white/15">
                {view.image ? (
                  <div className="relative aspect-square w-full">
                    <Image
                      src={view.image}
                      alt={view.name}
                      fill
                      sizes="(min-width: 1024px) 48vw, 92vw"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <ProductArt
                    kind={view.kind}
                    tone={view.tone}
                    label={view.name}
                    tag={tCommon('demoTag')}
                    className="aspect-square w-full"
                  />
                )}
              </div>
            </div>

            <div>
              <p className="eyebrow">
                {tStore('hero.eyebrow')} · {t(`category.${view.category}`)}
              </p>
              <h1 className="display-title mt-4 text-[clamp(2.8rem,6vw,4.8rem)]">{view.name}</h1>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-[0.62rem] font-extrabold tracking-[0.16em] text-gold-soft uppercase">
                  <LuInfo aria-hidden="true" className="h-3.5 w-3.5" />
                  {t('demoLabel')}
                </span>
                <span className="text-[0.66rem] font-bold tracking-[0.16em] text-sand/70 uppercase">
                  {tStore('taxNote')}
                </span>
              </div>

              <p className="mt-6 font-display text-[3rem] leading-none tracking-[0.03em] text-gold sm:text-[3.4rem]">
                {formatCop(view.priceCop, locale)}
              </p>

              <p className="mt-5 text-base leading-[1.8] text-sand sm:text-[1.06rem]">
                {view.description}
              </p>

              <AddToCartPanel product={view} locale={locale} />

              <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <h2 className="text-[0.68rem] font-extrabold tracking-[0.2em] text-gold uppercase">
                  {t('details')}
                </h2>
                <ul className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-sand">
                  {view.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold"
                      />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                <li className="rounded-2xl border border-white/10 bg-ink/45 p-4">
                  <p className="flex items-center gap-2 text-sm font-bold text-cream">
                    <LuTruck aria-hidden="true" className="h-4 w-4 shrink-0 text-gold" />
                    {t('shippingTitle')}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-sand">
                    {view.format === 'physical' ? t('shippingPhysical') : t('shippingDigital')}
                  </p>
                </li>
                <li className="rounded-2xl border border-white/10 bg-ink/45 p-4">
                  <p className="flex items-center gap-2 text-sm font-bold text-cream">
                    <LuShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-gold" />
                    {t('securePayment')}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-sand">{t('demoText')}</p>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="section">
          <div className="container-site">
            <SectionHeading eyebrow={tStore('featured')} title={t('related')} />
            <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
