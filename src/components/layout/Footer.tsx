import { getTranslations } from 'next-intl/server';
import { LuMail, LuPhone } from 'react-icons/lu';
import { siteConfig } from '@/data/site';
import { Link } from '@/i18n/navigation';
import { SocialIcon } from '@/components/ui/SocialIcon';

const exploreLinks = [
  { href: '/', key: 'home' },
  { href: '/biografia', key: 'biography' },
  { href: '/musica', key: 'music' },
  { href: '/videos', key: 'videos' },
  { href: '/galeria', key: 'gallery' },
  { href: '/tienda', key: 'store' },
  { href: '/contacto', key: 'booking' },
] as const;

function isPlaceholder(value: string): boolean {
  return value.includes('[') || value.includes(']');
}

export async function Footer() {
  const t = await getTranslations('footer');
  const tNav = await getTranslations('nav');
  const tCommon = await getTranslations('common');

  const phone = siteConfig.contact.phone;
  const email = siteConfig.contact.email;
  const phoneHref = `tel:${phone.replace(/[^\d+]/g, '')}`;
  const musicLinks = siteConfig.socials.filter((social) =>
    ['spotify', 'youtube', 'apple'].includes(social.id),
  );

  return (
    <footer className="relative border-t border-white/10 bg-black/50">
      <div
        className="h-px w-full bg-gradient-to-r from-transparent via-gold/60 to-transparent"
        aria-hidden="true"
      />

      <div className="container-site pt-16 pb-8">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_0.7fr_0.75fr_1fr] lg:gap-10">
          <div>
            <Link href="/" className="inline-flex min-h-12 items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-full border border-gold/60 bg-gradient-to-br from-red to-red-dark font-display text-2xl leading-none text-cream">
                DM
              </span>
              <span className="leading-none">
                <span className="block font-display text-3xl tracking-[0.08em] text-cream">
                  Diego Morán
                </span>
                <span className="mt-1 block text-[0.58rem] font-bold uppercase tracking-[0.24em] text-gold">
                  El Salsero Colombiano
                </span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-sand">
              {t('tagline')}
            </p>

            <ul
              aria-label={tCommon('socialNav')}
              className="mt-6 flex flex-wrap items-center gap-2.5"
            >
              {siteConfig.socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.label} — ${tCommon('opensInNewTab')}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-cream transition duration-300 hover:-translate-y-0.5 hover:border-gold hover:text-gold"
                  >
                    <SocialIcon id={social.id} className="h-[1.15rem] w-[1.15rem]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[0.7rem] font-extrabold uppercase tracking-[0.22em] text-gold">
              {t('explore')}
            </h2>
            <ul className="mt-4 space-y-1">
              {exploreLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-9 items-center text-[0.95rem] text-sand transition hover:text-gold-soft"
                  >
                    {tNav(item.key)}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/privacidad"
                  className="inline-flex min-h-9 items-center text-[0.95rem] text-sand transition hover:text-gold-soft"
                >
                  {t('privacy')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-[0.7rem] font-extrabold uppercase tracking-[0.22em] text-gold">
              {t('listen')}
            </h2>
            <ul className="mt-4 space-y-1">
              {musicLinks.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-2.5 text-[0.95rem] text-sand transition hover:text-gold-soft"
                  >
                    <SocialIcon id={social.id} className="h-4 w-4 text-gold/80" />
                    {social.label}
                    <span className="sr-only">({tCommon('opensInNewTab')})</span>
                  </a>
                </li>
              ))}
              <li>
                <Link
                  href="/musica"
                  className="inline-flex min-h-9 items-center text-[0.95rem] text-sand transition hover:text-gold-soft"
                >
                  {tNav('music')}
                </Link>
              </li>
              <li>
                <Link
                  href="/videos"
                  className="inline-flex min-h-9 items-center text-[0.95rem] text-sand transition hover:text-gold-soft"
                >
                  {tNav('videos')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-[0.7rem] font-extrabold uppercase tracking-[0.22em] text-gold">
              {t('contact')}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-sand">{t('contactNote')}</p>

            <ul className="mt-4 space-y-3 text-[0.95rem]">
              <li className="flex items-start gap-3">
                <LuMail aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-gold" />
                {isPlaceholder(email) ? (
                  <span className="break-all text-cream">{email}</span>
                ) : (
                  <a href={`mailto:${email}`} className="break-all text-cream hover:text-gold-soft">
                    {email}
                  </a>
                )}
              </li>
              <li className="flex items-start gap-3">
                <LuPhone aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-gold" />
                {isPlaceholder(phone) ? (
                  <span className="text-cream">{phone}</span>
                ) : (
                  <a href={phoneHref} className="text-cream hover:text-gold-soft">
                    {phone}
                  </a>
                )}
              </li>
            </ul>

            <Link href="/contacto" className="btn-gold mt-6 min-h-11 px-5 text-[0.7rem]">
              {tCommon('hire')}
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-white/10 pt-6 text-sm text-sand/85 md:flex-row md:items-center md:justify-between md:gap-6">
          <p>{t('rights')}</p>
          <p>{t('credit')}</p>
        </div>
      </div>
    </footer>
  );
}
