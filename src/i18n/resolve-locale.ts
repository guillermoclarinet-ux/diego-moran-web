import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing, type AppLocale } from './routing';

/**
 * Valida el idioma de la ruta, activa el renderizado estático cuando aplica
 * y devuelve un locale tipado. Uso exclusivo en componentes de servidor.
 */
export function resolveLocale(rawLocale: string): AppLocale {
  if (!hasLocale(routing.locales, rawLocale)) {
    notFound();
  }

  setRequestLocale(rawLocale);
  return rawLocale;
}
