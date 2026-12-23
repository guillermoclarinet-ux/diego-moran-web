import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['es', 'en'],
  defaultLocale: 'es',
  // El español vive en la raíz (/) y el inglés en /en.
  localePrefix: 'as-needed',
  // El idioma se recuerda con la cookie propia "dm-locale" (ver src/proxy.ts).
  localeDetection: false,
});

export type AppLocale = (typeof routing.locales)[number];
