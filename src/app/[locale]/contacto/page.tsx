import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { FaWhatsapp } from 'react-icons/fa6';
import { LuMail, LuPhone } from 'react-icons/lu';
import { BookingForm } from '@/components/forms/BookingForm';
import { OfficialPhoto } from '@/components/ui/OfficialPhoto';
import { PageHero } from '@/components/ui/PageHero';
import { PhotoPlaceholder } from '@/components/ui/PhotoPlaceholder';
import { getWhatsappUrl, siteConfig } from '@/data/site';
import { resolveLocale } from '@/i18n/resolve-locale';
import { buildPageMetadata } from '@/lib/seo';

type ContactPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: ContactPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'meta.booking' });

  return buildPageMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/contacto',
  });
}

export default async function ContactPage({ params }: ContactPageProps) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'booking' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });

  const phone = siteConfig.contact.phone;
  const email = siteConfig.contact.email;
  const phoneIsPlaceholder = phone.includes('[');
  const emailIsPlaceholder = email.includes('[');
  const phoneHref = `tel:${phone.replace(/[^\d+]/g, '')}`;

  return (
    <>
      <PageHero eyebrow={t('hero.eyebrow')} title={t('hero.title')} lead={t('hero.lead')} />

      <section className="section">
        <div className="container-site grid gap-10 lg:grid-cols-[0.76fr_1.24fr] lg:items-start">
          <aside className="space-y-6 lg:sticky lg:top-28">
            <div className="card p-6 sm:p-7">
              <h2 className="display-title text-4xl sm:text-5xl">{t('contact.title')}</h2>
              <p className="mt-3 text-sm leading-relaxed text-sand">{t('contact.note')}</p>

              <ul className="mt-6 space-y-3">
                <li className="flex items-start gap-4 rounded-2xl border border-white/10 bg-ink/45 p-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold/10 text-gold">
                    <LuPhone aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[0.64rem] font-extrabold uppercase tracking-[0.2em] text-gold">
                      {t('contact.phone')}
                    </p>
                    {phoneIsPlaceholder ? (
                      <p className="mt-1 font-semibold break-words text-cream">{phone}</p>
                    ) : (
                      <a
                        href={phoneHref}
                        className="mt-1 block font-semibold break-words text-cream transition hover:text-gold-soft"
                      >
                        {phone}
                      </a>
                    )}
                  </div>
                </li>

                <li className="flex items-start gap-4 rounded-2xl border border-white/10 bg-ink/45 p-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold/10 text-gold">
                    <LuMail aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[0.64rem] font-extrabold uppercase tracking-[0.2em] text-gold">
                      {t('contact.email')}
                    </p>
                    {emailIsPlaceholder ? (
                      <p className="mt-1 font-semibold break-all text-cream">{email}</p>
                    ) : (
                      <a
                        href={`mailto:${email}`}
                        className="mt-1 block font-semibold break-all text-cream transition hover:text-gold-soft"
                      >
                        {email}
                      </a>
                    )}
                  </div>
                </li>
              </ul>

              <a
                href={getWhatsappUrl(locale)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp mt-4 w-full"
              >
                <FaWhatsapp aria-hidden="true" className="h-5 w-5" />
                {t('contact.whatsappCta')}
                <span className="sr-only">({tCommon('opensInNewTab')})</span>
              </a>
            </div>

            <OfficialPhoto
              src={siteConfig.media.bookingPhoto}
              alt={t('contact.photoAlt')}
              className="aspect-[4/3] w-full rounded-3xl shadow-[0_35px_70px_-40px_rgba(0,0,0,0.95)] ring-1 ring-white/10"
              sizes="(min-width: 1024px) 34vw, 92vw"
            >
              <PhotoPlaceholder
                tone="ember"
                variant="banner"
                label={tCommon('officialMaterial')}
                ariaLabel={t('contact.photoAlt')}
                className="h-full w-full rounded-3xl"
              />
            </OfficialPhoto>
          </aside>

          <div className="card p-6 sm:p-8 lg:p-10">
            <h2 className="display-title text-4xl sm:text-5xl">{t('form.title')}</h2>
            <p className="mt-3 text-sm leading-relaxed text-sand">{t('form.subtitle')}</p>
            <BookingForm locale={locale} />
          </div>
        </div>
      </section>
    </>
  );
}
