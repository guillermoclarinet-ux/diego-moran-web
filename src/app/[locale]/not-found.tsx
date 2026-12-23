import { getTranslations } from 'next-intl/server';
import { LuArrowRight } from 'react-icons/lu';
import { PhotoPlaceholder } from '@/components/ui/PhotoPlaceholder';
import { Link } from '@/i18n/navigation';

export default async function NotFound() {
  const t = await getTranslations('notFound');

  return (
    <section className="hero-stage relative overflow-hidden">
      <div aria-hidden="true" className="pattern-grid absolute inset-0 opacity-40" />
      <div className="container-site relative grid items-center gap-12 py-20 sm:py-24 lg:min-h-[70svh] lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="eyebrow">{t('eyebrow')}</p>
          <h1 className="display-title mt-5 text-[clamp(3.4rem,9vw,7rem)]">{t('title')}</h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-sand sm:text-lg">
            {t('description')}
          </p>
          <div className="mt-8">
            <Link href="/" className="btn-gold">
              {t('cta')}
              <LuArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <PhotoPlaceholder
            tone="night"
            variant="portrait"
            monogram="404"
            ariaLabel={t('eyebrow')}
            className="aspect-[4/5] w-full rounded-[2rem]"
          />
        </div>
      </div>
    </section>
  );
}
