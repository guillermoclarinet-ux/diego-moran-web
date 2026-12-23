import type { AppLocale, Localized } from '@/types/content';

/**
 * DATOS GENERALES DEL SITIO
 * Edita aquí los datos de contacto, redes y espacios para fotos oficiales.
 * Los valores entre corchetes son marcadores pendientes de completar.
 */
export const siteConfig = {
  name: 'Diego Morán',
  fullName: 'Diego Mauricio Morán González',
  nickname: 'El Bravo de la Salsa Colombiana',
  city: 'Barranquilla',
  country: 'Colombia',
  countryCode: 'CO',
  currency: 'COP',
  locale: 'es-CO',
  contact: {
    /** Reemplazar por el número real, por ejemplo: +57 300 000 0000 */
    phone: '[TELÉFONO]',
    /** Reemplazar por el correo real de contrataciones */
    email: '[EMAIL]',
    /** Reemplazar por el número real de WhatsApp en formato internacional, solo dígitos: 573000000000 */
    whatsappNumber: '[NÚMERO]',
    whatsappMessage: {
      es: 'Hola, quiero información para contratar a Diego Morán, El Bravo de la Salsa Colombiana.',
      en: 'Hello, I would like information about booking Diego Morán, El Bravo de la Salsa Colombiana.',
    } satisfies Localized,
  },
  /**
   * ESPACIOS PARA MATERIAL OFICIAL
   * Cuando tengas las fotos oficiales, guárdalas en /public/images y escribe aquí
   * la ruta correspondiente, por ejemplo: '/images/diego-moran-hero.jpg'.
   * Mientras el valor sea null se muestra un marcador de diseño propio.
   */
  media: {
    heroPhoto: null as string | null,
    bioPhoto: null as string | null,
    bookingPhoto: null as string | null,
    storeBanner: null as string | null,
  },
  socials: [
    {
      id: 'spotify',
      label: 'Spotify',
      href: 'https://open.spotify.com/artist/6nKy4vPEfFBmwtoGwISJXj',
    },
    {
      id: 'youtube',
      label: 'YouTube',
      href: 'https://www.youtube.com/@DiegoMoranOfficial',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      href: 'https://www.instagram.com/diegomoransalsa/',
    },
    {
      id: 'facebook',
      label: 'Facebook',
      href: 'https://www.facebook.com/diegomoranoficial',
    },
    {
      id: 'apple',
      label: 'Apple Music',
      href: 'https://music.apple.com/mx/artist/diego-moran/323549592',
    },
  ],
} as const;

export type SocialId = (typeof siteConfig.socials)[number]['id'];

export const spotifyArtistId = '6nKy4vPEfFBmwtoGwISJXj';
export const spotifyEmbedUrl = `https://open.spotify.com/embed/artist/${spotifyArtistId}?utm_source=generator&theme=0`;
export const youtubeChannelUrl = 'https://www.youtube.com/@DiegoMoranOfficial';

export function getWhatsappUrl(locale: AppLocale): string {
  const message = encodeURIComponent(siteConfig.contact.whatsappMessage[locale]);
  return `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${message}`;
}
