import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LuArrowRight, LuMusic } from 'react-icons/lu';
import { OfficialPhoto } from '@/components/ui/OfficialPhoto';
import { PageHero } from '@/components/ui/PageHero';
import { PhotoPlaceholder } from '@/components/ui/PhotoPlaceholder';
import { RepertoireList } from '@/components/music/RepertoireList';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { repertoire, timeline } from '@/data/artist';
import { siteConfig } from '@/data/site';
import { Link } from '@/i18n/navigation';
import { resolveLocale } from '@/i18n/resolve-locale';
import { cn } from '@/lib/cn';
import { buildPageMetadata } from '@/lib/seo';
import { pickLocalized } from '@/types/content';

type BiographyPageProps = {
  params: Promise<{ locale: string }>;
};

type Fact = {
  label: string;
  value: string;
};

export async function generateMetadata({ params }: BiographyPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'meta.biography' });

  return buildPageMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/biografia',
  });
}

export default async function BiographyPage({ params }: BiographyPageProps) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'biography' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });

  const paragraphs = t.raw('intro.paragraphs') as string[];
  const facts = t.raw('intro.facts') as Fact[];

  return (
    <>
      <PageHero eyebrow={t('hero.eyebrow')} title={t('hero.title')} lead={t('hero.lead')} />

      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-[0.86fr_1.14fr] lg:items-start lg:gap-16">
          <div className="mx-auto w-full max-w-md lg:sticky lg:top-28">
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[2.1rem] border border-gold/25"
              />
              <OfficialPhoto
                src={siteConfig.media.bioPhoto}
                alt={t('intro.photoAlt')}
                className="aspect-[4/5] w-full rounded-[1.8rem] shadow-[0_45px_90px_-40px_rgba(0,0,0,0.95)] ring-1 ring-white/15"
                sizes="(min-width: 1024px) 32vw, 92vw"
              >
                <PhotoPlaceholder
                  tone="wine"
                  variant="portrait"
                  label={tCommon('officialMaterial')}
                  ariaLabel={t('intro.photoAlt')}
                  className="h-full w-full rounded-[1.8rem]"
                />
              </OfficialPhoto>
            </div>

            <div className="card mt-8 p-6">
              <h2 className="text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-gold">
                {t('intro.factsTitle')}
              </h2>
              <dl className="mt-4 divide-y divide-white/10">
                {facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[8rem_1fr] sm:gap-4"
                  >
                    <dt className="text-xs font-bold uppercase tracking-[0.12em] text-sand/70">
                      {fact.label}
                    </dt>
                    <dd className="text-sm font-semibold text-cream">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div>
            <SectionHeading eyebrow={t('intro.eyebrow')} title={t('intro.title')} />

            <p className="mt-5 font-display text-3xl leading-none tracking-[0.06em] text-gold sm:text-4xl">
              {t('hero.subtitle')}
            </p>

            <div className="mt-6 space-y-5">
              {paragraphs.map((paragraph, index) => (
                <p
                  key={paragraph}
                  className={cn(
                    'text-base leading-[1.85] sm:text-[1.06rem]',
                    index === 0
                      ? 'text-cream first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[4.7rem] first-letter:leading-[0.78] first-letter:text-gold'
                      : 'text-sand',
                  )}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/musica" className="btn-gold">
                <LuMusic aria-hidden="true" className="h-4 w-4" />
                {tCommon('listen')}
              </Link>
              <Link href="/contacto" className="btn-outline">
                {tCommon('hire')}
                <LuArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="relative border-y border-white/10 bg-black/25 py-20 sm:py-24 lg:py-28">
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-red/10 blur-[120px]"
        />
        <div className="container-site relative">
          <SectionHeading
            eyebrow={t('timeline.eyebrow')}
            title={t('timeline.title')}
            description={t('timeline.description')}
          />

          <ol className="relative mt-12 space-y-5">
            <span
              aria-hidden="true"
              className="absolute top-4 bottom-4 left-[1.15rem] w-px bg-gradient-to-b from-gold via-red to-transparent md:left-[8.65rem]"
            />

            {timeline.map((item) => (
              <li
                key={item.id}
                className="relative grid gap-3 md:grid-cols-[8rem_1fr] md:gap-10"
              >
                <div className="pl-14 md:pt-6 md:pr-1 md:pl-0 md:text-right">
                  <span className="inline-flex rounded-full border border-gold/30 bg-gold/10 px-3 py-1 font-display text-xl leading-none tracking-[0.08em] text-gold">
                    {pickLocalized(item.period, locale)}
                  </span>
                </div>

                <div className="relative ml-14 rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition duration-300 hover:border-gold/35 hover:bg-white/[0.05] md:ml-0 md:p-6">
                  <span
                    aria-hidden="true"
                    className="absolute top-7 -left-[2.7rem] h-3 w-3 rounded-full bg-gold ring-4 ring-ink md:-left-[2.22rem]"
                  />
                  <h3 className="font-display text-[1.85rem] leading-none tracking-[0.04em] text-cream sm:text-3xl">
                    {pickLocalized(item.title, locale)}
                  </h3>
                  <p className="mt-2.5 text-[0.95rem] leading-relaxed text-sand">
                    {pickLocalized(item.description, locale)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container-site grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
          <div>
            <SectionHeading
              eyebrow={t('repertoire.eyebrow')}
              title={t('repertoire.title')}
              description={t('repertoire.description')}
            />
            <div className="mt-7">
              <Link href="/musica" className="text-link">
                {tCommon('listen')}
                <LuArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <RepertoireList songs={repertoire} />
        </div>
      </section>

      <section className="warm-stage relative overflow-hidden border-t border-white/10 py-20 sm:py-24">
        <div aria-hidden="true" className="pattern-rays absolute inset-0 opacity-50" />
        <div className="container-site relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="eyebrow">{tCommon('hire')}</p>
            <h2 className="display-title mt-4 text-[clamp(2.6rem,5vw,4.4rem)]">
              {t('cta.title')}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-sand sm:text-lg">
              {t('cta.description')}
            </p>
          </div>
          <Link href="/contacto" className="btn-gold shrink-0">
            {t('cta.button')}
            <LuArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
