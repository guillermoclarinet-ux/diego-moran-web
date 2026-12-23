import { getLocale, getTranslations } from 'next-intl/server';
import { FaWhatsapp } from 'react-icons/fa6';
import { getWhatsappUrl } from '@/data/site';

/** Botón flotante de WhatsApp con mensaje predefinido en el idioma activo. */
export async function WhatsAppButton() {
  const locale = await getLocale();
  const t = await getTranslations('whatsapp');
  const href = getWhatsappUrl(locale === 'en' ? 'en' : 'es');

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('label')}
      className="group fixed right-4 bottom-5 z-40 inline-flex items-center gap-2 rounded-full sm:right-6 sm:bottom-6"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none hidden translate-x-2 items-center rounded-full border border-white/10 bg-coal/95 px-4 py-2 text-xs font-bold whitespace-nowrap text-cream opacity-0 shadow-xl backdrop-blur transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 lg:inline-flex"
      >
        {t('shortLabel')}
      </span>
      <span className="relative grid h-14 w-14 place-items-center rounded-full bg-whatsapp text-ink shadow-[0_18px_35px_-10px_rgba(37,211,102,0.75)] ring-2 ring-white/25 transition duration-300 group-hover:scale-105 group-hover:bg-[#42e27c]">
        <FaWhatsapp aria-hidden="true" className="h-8 w-8" />
      </span>
    </a>
  );
}
