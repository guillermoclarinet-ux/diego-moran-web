import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LuInfo, LuShieldCheck, LuTruck } from 'react-icons/lu';
import { ProductCatalog } from '@/components/store/ProductCatalog';
import { StoreUnderConstruction } from '@/components/store/StoreUnderConstruction';
import { PageHero } from '@/components/ui/PageHero';
import { products } from '@/data/products';
import { storeConfig } from '@/data/site';
import { resolveLocale } from '@/i18n/resolve-locale';
import { toStoreProduct } from '@/lib/product-view';
import { buildPageMetadata } from '@/lib/seo';

type StorePageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: StorePageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'meta.store' });

  return buildPageMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/tienda',
  });
}

export default async function StorePage({ params }: StorePageProps) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);

  if (storeConfig.underConstruction) {
    return <StoreUnderConstruction locale={locale} />;
  }

  const t = await getTranslations({ locale, namespace: 'store' });
  const catalog = products.map((product) => toStoreProduct(product, locale));

  return (
    <>
      <PageHero eyebrow={t('hero.eyebrow')} title={t('hero.title')} lead={t('hero.lead')} />

      <section className="section">
        <div className="container-site">
          <div className="card flex flex-col gap-4 border-gold/25 bg-gold/[0.05] p-5 sm:flex-row sm:items-start sm:p-6">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/35 bg-gold/10 text-gold">
              <LuInfo aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl leading-none tracking-[0.04em] text-cream sm:text-[1.7rem]">
                {t('demoNotice.title')}
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-sand">
                {t('demoNotice.text')}
              </p>
            </div>
          </div>

          <div className="mt-12">
            <p className="eyebrow">{t('hero.eyebrow')}</p>
            <h2 className="display-title mt-3 text-[clamp(2.6rem,5.4vw,4.2rem)]">
              {t('catalogTitle')}
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-sand">
              {t('catalogDescription')}
            </p>
          </div>

          <ProductCatalog products={catalog} locale={locale} className="mt-9" />

          <ul className="mt-12 grid gap-4 border-t border-white/10 pt-8 text-sm text-sand sm:grid-cols-3">
            <li className="flex items-start gap-3">
              <LuTruck aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <span className="leading-relaxed">{t('shippingNote')}</span>
            </li>
            <li className="flex items-start gap-3">
              <LuShieldCheck aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <span className="leading-relaxed">
                {t('taxNote')} {t('demoNotice.title')}.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <LuInfo aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <span className="leading-relaxed">{t('demoNotice.text')}</span>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
