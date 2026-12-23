import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LuArrowRight } from 'react-icons/lu';
import { GalleryGrid } from '@/components/gallery/GalleryGrid';
import { PageHero } from '@/components/ui/PageHero';
import { Link } from '@/i18n/navigation';
import { resolveLocale } from '@/i18n/resolve-locale';
import { buildPageMetadata } from '@/lib/seo';

type GalleryPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: GalleryPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'meta.gallery' });

  return buildPageMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/galeria',
  });
}

export default async function GalleryPage({ params }: GalleryPageProps) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'gallery' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });

  return (
    <>
      <PageHero
        eyebrow={t('hero.eyebrow')}
        title={t('hero.title')}
        lead={t('hero.lead')}
      />

      <section className="section">
        <div className="container-site">
          <GalleryGrid locale={locale} />

          <div className="mt-8 flex flex-col items-start justify-between gap-5 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
            <p className="max-w-2xl text-sm leading-relaxed text-sand/80">{t('note')}</p>
            <Link href="/contacto" className="btn-gold shrink-0">
              {tCommon('hire')}
              <LuArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
