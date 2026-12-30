import type { AppLocale, Localized } from '@/types/content';

/**
 * DATOS GENERALES DEL SITIO
 * Edita aquí los datos de contacto, redes y espacios para fotos oficiales.
 * Los valores entre corchetes son marcadores pendientes de completar.
 */
export const siteConfig = {
  name: 'Diego Morán',
  fullName: 'Diego Mauricio Morán González',
  nickname: 'El Salsero Colombiano',
  city: 'Barranquilla',
  country: 'Colombia',
  countryCode: 'CO',
  currency: 'COP',
  locale: 'es-CO',
  contact: {
    /** Teléfono público del artista (formato visible con indicativo). */
    phone: '+57 300 656 8780',
    /** Correo público de contrataciones */
    email: 'diegomoranorquesta@gmail.com',
    /** WhatsApp en formato internacional, solo dígitos (se usa en wa.me/…). */
    whatsappNumber: '573006568780',
    whatsappMessage: {
      es: 'Hola, quiero información para contratar a Diego Morán, El Salsero Colombiano.',
      en: 'Hello, I would like information about booking Diego Morán, The Colombian Salsero.',
    } satisfies Localized,
  },
  /**
   * CANCIÓN DEL VINILO DEL HERO
   * Se reproduce en el marco de la foto principal del inicio (HeroVinylPlayer).
   * - Al abrir el inicio se intenta reproducir automáticamente y el vinilo del
   *   marcador "Espacio reservado para fotografía oficial" gira mientras suena.
   * - Los navegadores bloquean el audio automático con sonido hasta que la persona
   *   interactúa. Si lo bloquean, aparece el botón dorado "Activar música" arriba
   *   a la derecha del marco y el propio vinilo también se puede pulsar.
   * - Al pausar, el vinilo se detiene.
   * - `audioFile`: si tienes el archivo oficial completo (MP3), guárdalo en
   *   /public/audio y escribe aquí la ruta, por ejemplo '/audio/la-murga-live.mp3'.
   *   Tiene prioridad sobre la vista previa.
   * - `previewUrl`: vista previa de 30 s servida por Spotify para esta pista
   *   (se usa en bucle mientras no exista el archivo completo).
   */
  entrySong: {
    title: 'La Murga - Live',
    artist: 'Diego Morán',
    spotifyTrackId: '3L8ofLk2k4gF5zl28UyuaE',
    spotifyUrl: 'https://open.spotify.com/track/3L8ofLk2k4gF5zl28UyuaE',
    audioFile: null as string | null,
    previewUrl: 'https://p.scdn.co/mp3-preview/16b47bc7db67becbf36fefe31305d19b1d452e2a',
    /** Volumen inicial (0 a 1). */
    volume: 0.6,
  },
  /**
   * ESPACIOS PARA MATERIAL OFICIAL
   * Cuando tengas las fotos oficiales, guárdalas en /public/images y escribe aquí
   * la ruta correspondiente, por ejemplo: '/images/diego-moran-hero.jpg'.
   * Mientras el valor sea null se muestra un marcador de diseño propio.
   */
  media: {
    heroPhoto: '/images/dsc09174-editar-1.jpg' as string | null,
    bioPhoto: '/images/dsc08973-editar.jpg' as string | null,
    bookingPhoto: '/images/dsc08993-editar.jpg' as string | null,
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

/**
 * ESTADO DE LA TIENDA
 * Cambia underConstruction a false cuando la tienda esté lista para publicarse.
 * Mientras sea true, todas las rutas de /tienda muestran el aviso "Tienda en
 * construcción" sin eliminar el catálogo, el carrito, el checkout ni los pagos.
 */
export const storeConfig: { underConstruction: boolean } = {
  underConstruction: true,
};

export function getWhatsappUrl(locale: AppLocale): string {
  const message = encodeURIComponent(siteConfig.contact.whatsappMessage[locale]);
  return `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${message}`;
}
