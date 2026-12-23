import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LuArrowRight } from 'react-icons/lu';
import { PageHero } from '@/components/ui/PageHero';
import { Link } from '@/i18n/navigation';
import { resolveLocale } from '@/i18n/resolve-locale';
import { buildPageMetadata } from '@/lib/seo';

type PrivacyPageProps = {
  params: Promise<{ locale: string }>;
};

type PolicySection = {
  title: string;
  body: string;
};

export async function generateMetadata({ params }: PrivacyPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'meta.privacy' });

  return buildPageMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/privacidad',
  });
}

export default async function PrivacyPage({ params }: PrivacyPageProps) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'privacy' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });
  const sections = t.raw('sections') as PolicySection[];

  return (
    <>
      <PageHero eyebrow={t('hero.eyebrow')} title={t('hero.title')} lead={t('hero.lead')} />

      <section className="section">
        <div className="container-site">
          <div className="card mx-auto max-w-4xl p-6 sm:p-10">
            <p className="text-sm font-medium text-sand/70">{t('updated')}</p>

            <div className="mt-8 space-y-8">
              {sections.map((section) => (
                <section key={section.title}>
                  <h2 className="font-display text-[1.9rem] leading-none tracking-[0.03em] text-cream sm:text-3xl">
                    {section.title}
                  </h2>
                  <p className="mt-3 text-[0.97rem] leading-[1.8] text-sand">{section.body}</p>
                </section>
              ))}
            </div>

            <div className="mt-10 border-t border-white/10 pt-7">
              <Link href="/contacto" className="btn-outline">
                {tCommon('hire')}
                <LuArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
