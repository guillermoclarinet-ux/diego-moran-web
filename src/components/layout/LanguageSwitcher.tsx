'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { cn } from '@/lib/cn';

const labels: Record<string, string> = {
  es: 'ES',
  en: 'EN',
};

/** Guarda la elección de idioma en una cookie legible por el proxy durante un año. */
function persistLocaleCookie(nextLocale: string) {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `dm-locale=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

/**
 * Cambia entre español e inglés, recuerda la elección en la cookie dm-locale
 * y mantiene la página actual.
 */
export function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations('common');
  const [isPending, startTransition] = useTransition();

  function changeLocale(nextLocale: string) {
    if (nextLocale === locale || isPending) return;

    persistLocaleCookie(nextLocale);

    startTransition(() => {
      router.replace(pathname, { locale: nextLocale });
    });
  }

  return (
    <div
      role="group"
      aria-label={t('language')}
      className="flex items-center rounded-full border border-white/15 bg-white/[0.04] p-1"
    >
      {routing.locales.map((item) => {
        const active = item === locale;
        const fullName = item === 'es' ? t('spanish') : t('english');

        return (
          <button
            key={item}
            type="button"
            lang={item}
            onClick={() => changeLocale(item)}
            aria-pressed={active}
            aria-label={fullName}
            disabled={isPending}
            className={cn(
              'inline-flex min-h-9 min-w-11 items-center justify-center rounded-full px-2.5 text-xs font-extrabold tracking-[0.08em] transition-colors duration-200 disabled:cursor-wait',
              active ? 'bg-gold text-ink shadow-sm' : 'text-sand hover:text-cream',
            )}
          >
            {labels[item]}
          </button>
        );
      })}
    </div>
  );
}
