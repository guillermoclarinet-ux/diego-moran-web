import { getTranslations } from 'next-intl/server';
import { LuArrowLeft, LuConstruction, LuMusic } from 'react-icons/lu';
import { PageHero } from '@/components/ui/PageHero';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/types/content';

type StoreUnderConstructionProps = {
  locale: AppLocale;
};

/**
 * Aviso temporal para la tienda. Se muestra en todas las rutas de /tienda
 * mientras storeConfig.underConstruction sea true, conservando el catálogo,
 * el carrito y el flujo de pago para cuando la tienda vuelva a publicarse.
 */
export async function StoreUnderConstruction({ locale }: StoreUnderConstructionProps) {
  const t = await getTranslations({ locale, namespace: 'store.construction' });

  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />

      <section className="section">
        <div className="container-site">
          <div className="warm-stage relative overflow-hidden rounded-[2rem] border border-gold/25 px-6 py-12 text-center shadow-[0_45px_90px_-45px_rgba(0,0,0,0.95)] sm:px-12 sm:py-16">
            <div aria-hidden="true" className="pattern-rays absolute inset-0 opacity-50" />
            <div
              aria-hidden="true"
              className="absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-gold/15 blur-[90px]"
            />

            <div className="relative mx-auto max-w-2xl">
              <span className="mx-auto grid h-20 w-20 place-items-center rounded-full border border-gold/40 bg-ink/80 text-gold shadow-[0_20px_45px_-15px_rgba(0,0,0,0.9)]">
                <LuConstruction aria-hidden="true" className="h-9 w-9" />
              </span>

              <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-ink/60 px-4 py-2 text-[0.66rem] font-extrabold tracking-[0.2em] text-gold uppercase backdrop-blur">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
                {t('badge')}
              </p>

              <h2 className="mt-5 font-display text-[clamp(2.2rem,5.5vw,4rem)] leading-[0.95] tracking-[0.02em] text-cream">
                {t('headline')}
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-sand sm:text-lg">
                {t('text')}
              </p>

              <p className="mt-4 text-sm font-semibold text-gold-soft">{t('note')}</p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/" className="btn-gold sm:min-w-48">
                  <LuArrowLeft aria-hidden="true" className="h-4 w-4" />
                  {t('homeCta')}
                </Link>
                <Link href="/musica" className="btn-outline sm:min-w-48">
                  <LuMusic aria-hidden="true" className="h-4 w-4" />
                  {t('musicCta')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
