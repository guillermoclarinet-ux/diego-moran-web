export type AppLocale = 'es' | 'en';

/** Texto editable con sus dos versiones de idioma. */
export type Localized = Record<AppLocale, string>;

/** Lista de textos editable con sus dos versiones de idioma. */
export type LocalizedList = Record<AppLocale, string[]>;

export function pickLocalized(value: Localized, locale: AppLocale): string {
  return value[locale] ?? value.es;
}

/** Paleta decorativa para marcadores de material oficial y portadas. */
export type ArtTone = 'red' | 'gold' | 'wine' | 'night' | 'ember' | 'ivory';
