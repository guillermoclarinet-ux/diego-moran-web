import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { FaSpotify, FaWhatsapp } from 'react-icons/fa6';
import { LuArrowRight, LuCalendarDays, LuHeadphones, LuPlay } from 'react-icons/lu';
import { GalleryGrid } from '@/components/gallery/GalleryGrid';
import { ReleaseCover } from '@/components/music/ReleaseCover';
import { RepertoireList } from '@/components/music/RepertoireList';
import { ArtistJsonLd } from '@/components/seo/ArtistJsonLd';
import { OfficialPhoto } from '@/components/ui/OfficialPhoto';
import { PhotoPlaceholder } from '@/components/ui/PhotoPlaceholder';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SocialIcon } from '@/components/ui/SocialIcon';
import { LazyYouTube } from '@/components/videos/LazyYouTube';
import { repertoire, releases } from '@/data/artist';
import { getWhatsappUrl, siteConfig } from '@/data/site';
import { videos } from '@/data/videos';
import { Link } from '@/i18n/navigation';
import { resolveLocale } from '@/i18n/resolve-locale';
import { buildPageMetadata } from '@/lib/seo';
import { pickLocalized } from '@/types/content';

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

const spotifyUrl =
  siteConfig.socials.find((social) => social.id === 'spotify')?.href ??
  'https://open.spotify.com/artist/6nKy4vPEfFBmwtoGwISJXj';

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'meta.home' });

  return buildPageMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/',
  });
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'home' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });
  const tVideos = await getTranslations({ locale, namespace: 'videos' });
  const tMusic = await getTranslations({ locale, namespace: 'music' });
  const featuredVideos = videos.slice(0, 2);

  return (
    <>
      <ArtistJsonLd locale={locale} />

      {/* 1. Inicio */}
      <section className="hero-stage relative overflow-hidden">
        <div aria-hidden="true" className="pattern-grid absolute inset-0 opacity-40" />
        <div
          aria-hidden="true"
          className="absolute top-1/3 -left-40 h-96 w-96 rounded-full bg-red/25 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="absolute right-0 bottom-0 h-80 w-80 rounded-full bg-gold/10 blur-[110px]"
        />

        <div className="container-site relative grid items-center gap-12 py-12 sm:py-16 lg:min-h-[calc(100svh-4.75rem)] lg:grid-cols-[1.06fr_0.94fr] lg:gap-10 lg:py-16">
          <div className="max-w-3xl">
            <p className="eyebrow animate-fade-up">{t('hero.eyebrow')}</p>

            <h1 className="mt-5 animate-fade-up delay-100">
              <span className="block font-display text-[clamp(5.4rem,17vw,11rem)] leading-[0.8] tracking-[0.01em] text-cream">
                {t('hero.nameLine1')}
              </span>
              <span className="gold-text block font-display text-[clamp(6rem,19vw,12.5rem)] leading-[0.8] tracking-[0.01em]">
                {t('hero.nameLine2')}
              </span>
            </h1>

            <p className="mt-5 animate-fade-up font-display text-[clamp(1.75rem,4.2vw,2.7rem)] leading-none tracking-[0.06em] text-cream delay-200">
              {t('hero.nickname')}
            </p>

            <p className="mt-6 max-w-xl animate-fade-up text-base leading-relaxed text-sand delay-300 sm:text-lg">
              {t('hero.lead')}
            </p>

            <div className="mt-8 flex animate-fade-up flex-col gap-3 delay-400 sm:flex-row sm:flex-wrap">
              <Link href="/musica" className="btn-gold sm:min-w-44">
                <LuPlay aria-hidden="true" className="h-4 w-4 fill-current" />
                {tCommon('listen')}
              </Link>
              <Link href="/contacto" className="btn-primary sm:min-w-44">
                <LuCalendarDays aria-hidden="true" className="h-4 w-4" />
                {tCommon('hire')}
              </Link>
            </div>

            <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-3 delay-500">
              <span className="mr-1 text-[0.66rem] font-bold uppercase tracking-[0.2em] text-sand/70">
                {locale === 'es' ? 'Sígueme' : 'Follow'}
              </span>
              <ul aria-label={tCommon('socialNav')} className="flex flex-wrap items-center gap-2">
                {siteConfig.socials.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${social.label} — ${tCommon('opensInNewTab')}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-cream transition duration-300 hover:-translate-y-0.5 hover:border-gold hover:text-gold"
                    >
                      <SocialIcon id={social.id} className="h-4 w-4" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <dl className="mt-9 grid max-w-xl animate-fade-up grid-cols-1 gap-4 border-t border-white/10 pt-6 delay-500 sm:grid-cols-3">
              <div>
                <dt className="text-[0.64rem] font-extrabold uppercase tracking-[0.2em] text-gold">
                  {t('hero.stats.originLabel')}
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-cream">
                  {t('hero.stats.originValue')}
                </dd>
              </div>
              <div>
                <dt className="text-[0.64rem] font-extrabold uppercase tracking-[0.2em] text-gold">
                  {t('hero.stats.genreLabel')}
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-cream">
                  {t('hero.stats.genreValue')}
                </dd>
              </div>
              <div>
                <dt className="text-[0.64rem] font-extrabold uppercase tracking-[0.2em] text-gold">
                  {t('hero.stats.sinceLabel')}
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-cream">
                  {t('hero.stats.sinceValue')}
                </dd>
              </div>
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-[32rem] animate-fade-in delay-200 lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute -inset-3 rounded-[2.4rem] border border-gold/25 sm:-inset-4"
            />
            <div
              aria-hidden="true"
              className="absolute -right-4 -bottom-5 hidden h-32 w-32 rounded-full border border-red/45 sm:block"
            />

            <OfficialPhoto
              src={siteConfig.media.heroPhoto}
              alt={t('hero.photoAlt')}
              className="aspect-[4/5] w-full rounded-[2rem] shadow-[0_50px_100px_-35px_rgba(0,0,0,0.95)] ring-1 ring-white/15"
              sizes="(min-width: 1024px) 44vw, 92vw"
              preload
            >
              <PhotoPlaceholder
                tone="red"
                variant="hero"
                label={t('hero.frameNote')}
                ariaLabel={t('hero.photoAlt')}
                className="h-full w-full rounded-[2rem]"
              />
            </OfficialPhoto>

            <div className="absolute -top-4 left-5 z-10 inline-flex items-center gap-2.5 rounded-full border border-gold/40 bg-coal/95 px-4 py-2.5 text-[0.62rem] font-extrabold uppercase tracking-[0.16em] text-gold shadow-2xl backdrop-blur sm:left-7">
              <span className="flex items-end gap-0.5" aria-hidden="true">
                <span className="eq-bar h-3 w-[2px]" />
                <span className="eq-bar h-4 w-[2px]" />
                <span className="eq-bar h-2.5 w-[2px]" />
              </span>
              {t('hero.photoBadge')}
            </div>
          </div>
        </div>
      </section>

      <div
        className="marquee relative overflow-hidden border-y border-gold/25 bg-red py-4"
        aria-hidden="true"
      >
        <div className="marquee-track">
          {[0, 1].map((group) => (
            <div key={group} className="flex shrink-0 items-center">
              {[0, 1, 2, 3].map((item) => (
                <span
                  key={item}
                  className="px-6 font-display text-2xl leading-none tracking-[0.1em] whitespace-nowrap text-cream sm:text-3xl"
                >
                  {t('marquee')}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 2. Biografía (resumen) */}
      <section className="section relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute top-1/4 -right-40 h-96 w-96 rounded-full bg-red/10 blur-[120px]"
        />
        <div className="container-site relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16">
          <div className="relative mx-auto w-full max-w-md lg:mx-0">
            <div
              aria-hidden="true"
              className="absolute -inset-3 rounded-[2.3rem] border border-gold/25"
            />
            <OfficialPhoto
              src={siteConfig.media.bioPhoto}
              alt={t('about.photoLabel')}
              className="aspect-[4/5] w-full rounded-[2rem] shadow-[0_45px_90px_-40px_rgba(0,0,0,0.95)] ring-1 ring-white/15"
              sizes="(min-width: 1024px) 38vw, 92vw"
            >
              <PhotoPlaceholder
                tone="wine"
                variant="portrait"
                label={tCommon('officialMaterial')}
                ariaLabel={t('about.photoLabel')}
                className="h-full w-full rounded-[2rem]"
              />
            </OfficialPhoto>

            <div className="absolute -right-3 -bottom-6 grid h-28 w-28 place-items-center rounded-full border border-gold/45 bg-ink text-center shadow-2xl sm:-right-6 sm:h-32 sm:w-32">
              <div>
                <p className="font-display text-3xl leading-none text-gold">
                  {t('about.sealTop')}
                </p>
                <p className="mt-1 text-[0.52rem] font-extrabold uppercase tracking-[0.18em] text-cream">
                  {t('about.sealBottom')}
                </p>
              </div>
            </div>
          </div>

          <div>
            <SectionHeading eyebrow={t('about.eyebrow')} title={t('about.title')} />
            <p className="mt-6 text-lg leading-relaxed font-semibold text-cream sm:text-xl">
              {t('about.lead')}
            </p>
            <p className="mt-4 text-base leading-[1.85] text-sand sm:text-lg">{t('about.body')}</p>

            <p className="mt-6 inline-flex rounded-full border border-gold/25 bg-gold/[0.07] px-4 py-2 text-[0.68rem] font-bold uppercase tracking-[0.15em] text-gold-soft">
              {t('about.highlights')}
            </p>

            <div className="mt-8">
              <Link href="/biografia" className="btn-gold">
                {t('about.cta')}
                <LuArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Repertorio */}
      <section className="relative border-y border-white/10 bg-black/25 py-20 sm:py-24">
        <div className="container-site">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow={t('repertoire.eyebrow')}
              title={t('repertoire.title')}
              description={t('repertoire.description')}
            />
            <Link href="/musica" className="btn-outline shrink-0">
              <LuHeadphones aria-hidden="true" className="h-4 w-4" />
              {t('repertoire.seeMusic')}
            </Link>
          </div>

          <RepertoireList songs={repertoire} className="mt-10 lg:grid-cols-3" />
        </div>
      </section>

      {/* 4. Discografía reciente */}
      <section className="warm-stage relative overflow-hidden py-20 sm:py-24 lg:py-28">
        <div aria-hidden="true" className="pattern-rays absolute inset-0 opacity-40" />
        <div className="container-site relative">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow={t('releases.eyebrow')}
              title={t('releases.title')}
              description={t('releases.description')}
            />
            <Link href="/musica" className="btn-outline shrink-0">
              <FaSpotify aria-hidden="true" className="h-5 w-5" />
              {t('releases.viewMusic')}
            </Link>
          </div>

          <ul className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {releases.map((release) => (
              <li key={release.slug}>
                <article>
                  <ReleaseCover release={release} pendingLabel={t('releases.coverNote')} />
                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-[1.8rem] leading-none tracking-[0.04em] text-cream">
                        {release.title}
                      </h3>
                      <p className="mt-1.5 text-sm font-semibold text-gold">{release.year}</p>
                    </div>
                    <a
                      href={spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${tMusic('discography.listen')}: ${release.title} (${tCommon('opensInNewTab')})`}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-cream transition hover:border-gold hover:bg-gold hover:text-ink"
                    >
                      <FaSpotify aria-hidden="true" className="h-5 w-5" />
                    </a>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Videos */}
      <section className="section">
        <div className="container-site">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow={t('videos.eyebrow')}
              title={t('videos.title')}
              description={t('videos.description')}
            />
            <Link href="/videos" className="btn-outline shrink-0">
              <LuPlay aria-hidden="true" className="h-4 w-4 fill-current" />
              {t('videos.cta')}
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {featuredVideos.map((video) => {
              const title = pickLocalized(video.title, locale);
              const subtitle = pickLocalized(video.subtitle, locale);

              return (
                <LazyYouTube
                  key={video.id}
                  youtubeId={video.youtubeId}
                  title={title}
                  subtitle={subtitle}
                  playLabel={tVideos('playNamed', { title })}
                  iframeTitle={tVideos('iframeTitle', { title })}
                  comingSoonLabel={tVideos('comingSoon')}
                  comingSoonDescription={tVideos('comingSoonDescription')}
                  privacyNote={tVideos('privacyNote')}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Galería (avance) */}
      <section className="relative border-y border-white/10 bg-black/25 py-20 sm:py-24">
        <div className="container-site">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow={t('gallery.eyebrow')}
              title={t('gallery.title')}
              description={t('gallery.description')}
            />
            <Link href="/galeria" className="btn-outline shrink-0">
              {t('gallery.cta')}
              <LuArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>

          <GalleryGrid locale={locale} limit={3} className="mt-10" />
        </div>
      </section>

      {/* 7. Contrataciones */}
      <section className="gold-stage relative overflow-hidden">
        <div aria-hidden="true" className="pattern-grid absolute inset-0 opacity-30" />
        <div
          aria-hidden="true"
          className="absolute -top-16 right-0 h-80 w-80 rounded-full bg-white/25 blur-[100px]"
        />

        <div className="container-site relative grid gap-10 py-20 sm:py-24 lg:grid-cols-[1.18fr_0.82fr] lg:items-center lg:py-28">
          <div>
            <p className="flex items-center gap-3 text-[0.7rem] font-extrabold uppercase tracking-[0.24em] text-ink">
              <span aria-hidden="true" className="h-px w-7 bg-ink/60" />
              {t('booking.eyebrow')}
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.9rem,6.5vw,5.4rem)] leading-[0.9] tracking-[0.015em] text-ink">
              {t('booking.title')}
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink/80 sm:text-lg">
              {t('booking.description')}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-ink/95 p-6 text-cream shadow-[0_40px_80px_-30px_rgba(0,0,0,0.75)] sm:p-8">
            <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-gold">
              {tCommon('hire')}
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <Link href="/contacto" className="btn-gold w-full">
                <LuCalendarDays aria-hidden="true" className="h-4 w-4" />
                {t('booking.cta')}
              </Link>
              <a
                href={getWhatsappUrl(locale)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp w-full"
              >
                <FaWhatsapp aria-hidden="true" className="h-5 w-5" />
                {t('booking.whatsapp')}
              </a>
            </div>
            <p className="mt-5 text-center text-xs leading-relaxed text-sand/75">
              {siteConfig.contact.phone} · {siteConfig.contact.email}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
