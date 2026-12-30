import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CartView } from '@/components/store/CartView';
import { StoreUnderConstruction } from '@/components/store/StoreUnderConstruction';
import { PageHero } from '@/components/ui/PageHero';
import { storeConfig } from '@/data/site';
import { resolveLocale } from '@/i18n/resolve-locale';
import { buildPageMetadata } from '@/lib/seo';

type CartPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: CartPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'meta.cart' });

  return buildPageMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/tienda/carrito',
  });
}

export default async function CartPage({ params }: CartPageProps) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);

  if (storeConfig.underConstruction) {
    return <StoreUnderConstruction locale={locale} />;
  }

  const t = await getTranslations({ locale, namespace: 'cart' });

  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('demoNote')} />

      <section className="section">
        <div className="container-site">
          <CartView />
        </div>
      </section>
    </>
  );
}
