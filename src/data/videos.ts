import type { Localized } from '@/types/content';

export type VideoItem = {
  id: string;
  /**
   * ID del video de YouTube (lo que va después de watch?v= o youtu.be/).
   * Ejemplo: si el enlace es https://www.youtube.com/watch?v=AbC123XyZ, escribe 'AbC123XyZ'.
   * Déjalo vacío ('') para mostrar la tarjeta "próximamente" mientras llega el material oficial.
   */
  youtubeId: string;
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
    id: 'lloro',
    youtubeId: '',
    title: { es: 'Lloro', en: 'Lloro' },
    subtitle: { es: 'Video musical', en: 'Music video' },
  },
  {
    id: 'besame',
    youtubeId: '',
    title: { es: 'Bésame', en: 'Bésame' },
    subtitle: { es: 'Video musical', en: 'Music video' },
  },
  {
    id: 'la-rebelion',
    youtubeId: '',
    title: { es: 'La Rebelión', en: 'La Rebelión' },
    subtitle: { es: 'Presentación en vivo', en: 'Live performance' },
  },
  {
    id: 'sobredosis',
    youtubeId: '',
    title: { es: 'Sobredosis', en: 'Sobredosis' },
    subtitle: { es: 'Presentación en vivo', en: 'Live performance' },
  },
  {
    id: 'pal-bailador',
    youtubeId: '',
    title: { es: "Pal' Bailador", en: "Pal' Bailador" },
    subtitle: { es: 'Presentación en vivo', en: 'Live performance' },
  },
  {
    id: 'la-murga',
    youtubeId: '',
    title: { es: 'La Murga', en: 'La Murga' },
    subtitle: { es: 'Presentación en vivo', en: 'Live performance' },
  },
];
