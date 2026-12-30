import type { Localized } from '@/types/content';

export type VideoItem = {
  id: string;
  /**
   * ID del video de YouTube (lo que va después de watch?v= o youtu.be/).
   * Ejemplo: si el enlace es https://www.youtube.com/watch?v=AbC123XyZ, escribe 'AbC123XyZ'.
   * Déjalo vacío ('') para mostrar la tarjeta "próximamente" mientras llega el material oficial.
   */
  youtubeId: string;
  /**
   * Ruta a la miniatura oficial del video en /public/images/videos.
   * Déjala en null para mostrar la tarjeta de diseño propio sin miniatura.
   */
  thumbnail: string | null;
  title: Localized;
  subtitle: Localized;
};

/**
 * VIDEOS OFICIALES
 * Edita esta lista para publicar, quitar o reordenar videos.
 * El reproductor solo se carga cuando la persona hace clic (carga diferida).
 */
export const videos: VideoItem[] = [
  {
    id: 'la-murga',
    // Diego Morán - La Murga (Live)
    youtubeId: 'lxdg55ja5Tg',
    thumbnail: '/images/videos/la-murga.jpg',
    title: { es: 'La Murga', en: 'La Murga' },
    subtitle: { es: 'Presentación en vivo', en: 'Live performance' },
  },
  {
    id: 'besame',
    youtubeId: '',
    thumbnail: null,
    title: { es: 'Bésame', en: 'Bésame' },
    subtitle: { es: 'Video musical', en: 'Music video' },
  },
  {
    id: 'la-rebelion',
    // La Rebelión - Alberto Barros (Concierto en vivo)
    youtubeId: 'UqXZbdu35Vw',
    thumbnail: '/images/videos/la-rebelion.jpg',
    title: { es: 'La Rebelión', en: 'La Rebelión' },
    subtitle: { es: 'Presentación en vivo', en: 'Live performance' },
  },
  {
    id: 'sobredosis',
    youtubeId: '',
    thumbnail: null,
    title: { es: 'Sobredosis', en: 'Sobredosis' },
    subtitle: { es: 'Presentación en vivo', en: 'Live performance' },
  },
  {
    id: 'pal-bailador',
    youtubeId: '',
    thumbnail: null,
    title: { es: "Pal' Bailador", en: "Pal' Bailador" },
    subtitle: { es: 'Presentación en vivo', en: 'Live performance' },
  },
];
