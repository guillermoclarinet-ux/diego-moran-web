import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { FaSpotify } from 'react-icons/fa6';
import { LuArrowRight, LuExternalLink } from 'react-icons/lu';
import { ReleaseCover } from '@/components/music/ReleaseCover';
import { RepertoireList } from '@/components/music/RepertoireList';
import { PageHero } from '@/components/ui/PageHero';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SocialIcon } from '@/components/ui/SocialIcon';
import { LazyYouTube } from '@/components/videos/LazyYouTube';
import { repertoire, releases } from '@/data/artist';
import { siteConfig, spotifyEmbedUrl } from '@/data/site';
import { videos } from '@/data/videos';
import { Link } from '@/i18n/navigation';
import { resolveLocale } from '@/i18n/resolve-locale';
import { cn } from '@/lib/cn';
import { buildPageMetadata } from '@/lib/seo';
import { pickLocalized } from '@/types/content';

type MusicPageProps = {
  params: Promise<{ locale: string }>;
};

const spotifyUrl =
  siteConfig.socials.find((social) => social.id === 'spotify')?.href ??
  'https://open.spotify.com/artist/6nKy4vPEfFBmwtoGwISJXj';

export async function generateMetadata({ params }: MusicPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'meta.music' });

  return buildPageMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/musica',
  });
}

export default async function MusicPage({ params }: MusicPageProps) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'music' });
  const tVideos = await getTranslations({ locale, namespace: 'videos' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });

  const platforms = siteConfig.socials.filter((social) =>
    ['spotify', 'apple', 'youtube'].includes(social.id),
  );
  // En la página de música solo se listan los videos que ya tienen enlace oficial.
  const availableVideos = videos.filter((video) =>
    /^[A-Za-z0-9_-]{11}$/.test(video.youtubeId.trim()),
  );

  return (
    <>
      <PageHero eyebrow={t('hero.eyebrow')} title={t('hero.title')} lead={t('hero.lead')} />

      <section className="section">
        <div className="container-site grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-14">
          <div>
            <SectionHeading
              eyebrow={t('spotify.eyebrow')}
              title={t('spotify.title')}
              description={t('spotify.description')}
            />

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href={spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold"
              >
                <FaSpotify aria-hidden="true" className="h-5 w-5" />
                {t('spotify.follow')}
                <span className="sr-only">({tCommon('opensInNewTab')})</span>
              </a>
            </div>

            <div className="mt-10">
              <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-gold">
                {t('platforms.eyebrow')}
              </p>
              <h2 className="mt-2 font-display text-3xl tracking-[0.04em] text-cream">
                {t('platforms.title')}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-sand">
                {t('platforms.description')}
              </p>

              <ul className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {platforms.map((platform) => (
                  <li key={platform.id}>
                    <a
                      href={platform.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-[4.5rem] items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3 transition duration-300 hover:-translate-y-0.5 hover:border-gold/45 hover:bg-white/[0.06]"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold/10 text-gold transition group-hover:bg-gold group-hover:text-ink">
                        <SocialIcon id={platform.id} className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-cream">
                          {platform.label}
                        </span>
                        <span className="mt-0.5 block text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-sand/70">
                          {t('platforms.open')}
                        </span>
                      </span>
                      <LuExternalLink
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-sand/60 transition group-hover:text-gold"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-3 rounded-[2.3rem] border border-gold/20"
            />
            <div className="card relative overflow-hidden p-2 sm:p-3">
              <div className="rounded-[1.35rem] bg-black/60 p-1.5 sm:p-2">
                <iframe
                  src={spotifyEmbedUrl}
                  title={t('spotify.iframeTitle')}
                  loading="lazy"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  className="h-[430px] w-full rounded-[1.2rem] border-0 sm:h-[500px]"
                />
              </div>
            </div>
            <p className="mt-4 text-center text-xs text-sand/70">
              Spotify · Diego Morán — {t('spotify.eyebrow')}
            </p>
          </div>
        </div>
      </section>

      <section className="warm-stage relative overflow-hidden border-y border-white/10 py-20 sm:py-24 lg:py-28">
        <div aria-hidden="true" className="pattern-grid absolute inset-0 opacity-30" />
        <div className="container-site relative">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow={t('discography.eyebrow')}
              title={t('discography.title')}
              description={t('discography.description')}
            />
            <a
              href={spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline shrink-0"
            >
              <FaSpotify aria-hidden="true" className="h-5 w-5" />
              {t('discography.listen')}
              <span className="sr-only">({tCommon('opensInNewTab')})</span>
            </a>
          </div>

          <ul className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {releases.map((release) => (
              <li key={release.slug}>
                <article>
                  <ReleaseCover release={release} pendingLabel={t('discography.coverNote')} />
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
                      aria-label={`${t('discography.listen')}: ${release.title} (${tCommon('opensInNewTab')})`}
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

      {availableVideos.length > 0 && (
        <section className="section border-t border-white/10">
          <div className="container-site">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <SectionHeading
                eyebrow={t('videos.eyebrow')}
                title={t('videos.title')}
                description={t('videos.description')}
              />
              <Link href="/videos" className="btn-outline shrink-0">
                {t('videos.cta')}
                <LuArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>

            <div
              className={cn(
                'mt-10 grid gap-6',
                availableVideos.length > 1 ? 'md:grid-cols-2' : 'mx-auto max-w-3xl',
              )}
            >
              {availableVideos.map((video) => {
                const title = pickLocalized(video.title, locale);
                const subtitle = pickLocalized(video.subtitle, locale);

                return (
                  <LazyYouTube
                    key={video.id}
                    youtubeId={video.youtubeId}
                    thumbnailSrc={video.thumbnail}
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
      )}

      <section className="section">
        <div className="container-site grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
          <div>
            <SectionHeading
              eyebrow={t('repertoire.eyebrow')}
              title={t('repertoire.title')}
              description={t('repertoire.description')}
            />
            <div className="mt-7">
              <a
                href={spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
              >
                {t('spotify.open')}
                <LuArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </div>
          <RepertoireList songs={repertoire} />
        </div>
      </section>
    </>
  );
}
