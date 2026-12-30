import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CheckoutForm } from '@/components/store/CheckoutForm';
import { StoreUnderConstruction } from '@/components/store/StoreUnderConstruction';
import { PageHero } from '@/components/ui/PageHero';
import { storeConfig } from '@/data/site';
import { resolveLocale } from '@/i18n/resolve-locale';
import { buildPageMetadata } from '@/lib/seo';
import { getWompiConfig } from '@/lib/wompi';

type CheckoutPageProps = {
  params: Promise<{ locale: string }>;
};

// El modo de pago (Wompi o demostración) depende de las variables de entorno en tiempo de ejecución.
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: CheckoutPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'meta.checkout' });

  return buildPageMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/tienda/checkout',
    noIndex: true,
  });
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);

  if (storeConfig.underConstruction) {
    return <StoreUnderConstruction locale={locale} />;
  }

  const t = await getTranslations({ locale, namespace: 'checkout' });
  const wompiEnv = getWompiConfig()?.env ?? null;

  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />

      <section className="section">
        <div className="container-site">
          <CheckoutForm wompiEnv={wompiEnv} />
        </div>
      </section>
    </>
  );
}
