import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { FaYoutube } from 'react-icons/fa6';
import { LazyYouTube } from '@/components/videos/LazyYouTube';
import { PageHero } from '@/components/ui/PageHero';
import { videos } from '@/data/videos';
import { youtubeChannelUrl } from '@/data/site';
import { resolveLocale } from '@/i18n/resolve-locale';
import { buildPageMetadata } from '@/lib/seo';
import { pickLocalized } from '@/types/content';

type VideosPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: VideosPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'meta.videos' });

  return buildPageMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/videos',
  });
}

export default async function VideosPage({ params }: VideosPageProps) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'videos' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });

  return (
    <>
      <PageHero eyebrow={t('hero.eyebrow')} title={t('hero.title')} lead={t('hero.lead')} />

      <section className="section">
        <div className="container-site">
          <div className="grid gap-6 md:grid-cols-2">
            {videos.map((video) => {
              const title = pickLocalized(video.title, locale);
              const subtitle = pickLocalized(video.subtitle, locale);

              return (
                <LazyYouTube
                  key={video.id}
                  youtubeId={video.youtubeId}
                  thumbnailSrc={video.thumbnail}
                  title={title}
                  subtitle={subtitle}
                  playLabel={t('playNamed', { title })}
                  iframeTitle={t('iframeTitle', { title })}
                  comingSoonLabel={t('comingSoon')}
                  comingSoonDescription={t('comingSoonDescription')}
                  privacyNote={t('privacyNote')}
                />
              );
            })}
          </div>

          <p className="mt-7 flex items-start gap-2 text-sm leading-relaxed text-sand/75">
            <span
              aria-hidden="true"
              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold"
            />
            {t('privacyNote')}
          </p>

          <div className="mt-12 flex justify-center">
            <a
              href={youtubeChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold"
            >
              <FaYoutube aria-hidden="true" className="h-5 w-5" />
              {t('channelCta')}
              <span className="sr-only">({tCommon('opensInNewTab')})</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
