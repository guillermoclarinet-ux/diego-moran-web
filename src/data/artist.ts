import type { Localized } from '@/types/content';

export type TimelineItem = {
  id: string;
  period: Localized;
  title: Localized;
  description: Localized;
};

export type Release = {
  slug: string;
  title: string;
  year: number;
  /** Ruta a la portada oficial en /public/images, por ejemplo '/images/lloro.jpg'. */
  coverImage: string | null;
  tone: 'red' | 'gold' | 'wine' | 'night';
};

/** Repertorio confirmado del artista. */
export const repertoire: string[] = [
  'Sobredosis',
  'La Rebelión',
  'La Murga',
  "Pal' Bailador",
  'Quítate Tú',
  'El Muñeco de la Ciudad',
  'Lloro',
];

/**
 * LÍNEA DE TIEMPO
 * Los hitos corresponden únicamente a la información suministrada.
 * Las agrupaciones sin fecha exacta se presentan como etapa de trayectoria.
 */
export const timeline: TimelineItem[] = [
  {
    id: 'inicios',
    period: { es: 'Mediados de los 90', en: 'Mid-1990s' },
    title: { es: 'Inicios con Los Tímidos', en: 'Beginnings with Los Tímidos' },
    description: {
      es: 'Diego Morán inicia su carrera como cantante de salsa con el grupo Los Tímidos, dando el primer paso de una trayectoria dedicada al género.',
      en: 'Diego Morán begins his salsa singing career with the group Los Tímidos, taking the first step in a career devoted to the genre.',
    },
  },
  {
    id: 'latin-brothers',
    period: { es: 'Trayectoria', en: 'Career' },
    title: { es: 'The Latin Brothers', en: 'The Latin Brothers' },
    description: {
      es: 'Ha formado parte de The Latin Brothers, una de las agrupaciones históricas de la salsa colombiana.',
      en: 'He has been part of The Latin Brothers, one of the historic orchestras of Colombian salsa.',
    },
  },
  {
    id: 'fruko',
    period: { es: 'Trayectoria', en: 'Career' },
    title: { es: 'Fruko y sus Tesos', en: 'Fruko y sus Tesos' },
    description: {
      es: 'Su recorrido incluye participaciones con Fruko y sus Tesos, referente de la salsa en Colombia.',
      en: 'His journey includes performances with Fruko y sus Tesos, a reference point for salsa in Colombia.',
    },
  },
  {
    id: 'gale',
    period: { es: 'Trayectoria', en: 'Career' },
    title: { es: 'Grupo Galé', en: 'Grupo Galé' },
    description: {
      es: 'También ha hecho parte del Grupo Galé, llevando su voz a escenarios de la salsa internacional.',
      en: 'He has also been part of Grupo Galé, bringing his voice to international salsa stages.',
    },
  },
  {
    id: 'titanes',
    period: { es: 'Trayectoria', en: 'Career' },
    title: { es: 'Los Titanes', en: 'Los Titanes' },
    description: {
      es: 'Ha participado en Los Titanes, sumando otra agrupación emblemática a su hoja de vida artística.',
      en: 'He has performed with Los Titanes, adding another emblematic orchestra to his artistic career.',
    },
  },
  {
    id: 'son-mocana',
    period: { es: 'Trayectoria', en: 'Career' },
    title: { es: 'Juventino Ojito y su Son Mocaná', en: 'Juventino Ojito y su Son Mocaná' },
    description: {
      es: 'Su experiencia incluye a Juventino Ojito y su Son Mocaná, una de las agrupaciones que ha compartido con él su música.',
      en: 'His experience includes Juventino Ojito y su Son Mocaná, one of the orchestras that has shared its music with him.',
    },
  },
  {
    id: 'lloro',
    period: { es: '2019', en: '2019' },
    title: { es: 'Lloro', en: 'Lloro' },
    description: {
      es: 'Lanzamiento de Lloro, parte de su discografía reciente.',
      en: 'Release of Lloro, part of his recent discography.',
    },
  },
  {
    id: 'besame',
    period: { es: '2020', en: '2020' },
    title: { es: 'Bésame', en: 'Bésame' },
    description: {
      es: 'Lanzamiento de Bésame, sumándose a su repertorio grabado.',
      en: 'Release of Bésame, joining his recorded repertoire.',
    },
  },
  {
    id: 'menos-mal',
    period: { es: '2023', en: '2023' },
    title: { es: 'Menos Mal Tenemos Salsa', en: 'Menos Mal Tenemos Salsa' },
    description: {
      es: 'Lanzamiento de Menos Mal Tenemos Salsa.',
      en: 'Release of Menos Mal Tenemos Salsa.',
    },
  },
  {
    id: 'esta-vivo',
    period: { es: '2023', en: '2023' },
    title: { es: 'Está Vivo el Amor', en: 'Está Vivo el Amor' },
    description: {
      es: 'Lanzamiento de Está Vivo el Amor, el más reciente de su discografía.',
      en: 'Release of Está Vivo el Amor, the most recent title in his discography.',
    },
  },
];

/** Discografía reciente. */
export const releases: Release[] = [
  {
    slug: 'lloro',
    title: 'Lloro',
    year: 2019,
    coverImage: '/images/releases/lloro.jpg',
    tone: 'wine',
  },
  {
    slug: 'besame',
    title: 'Bésame',
    year: 2020,
    coverImage: '/images/releases/besame.jpg',
    tone: 'red',
  },
  {
    slug: 'menos-mal-tenemos-salsa',
    title: 'Menos Mal Tenemos Salsa',
    year: 2023,
    coverImage: '/images/releases/menos-mal-tenemos-salsa.jpg',
    tone: 'gold',
  },
  {
    slug: 'esta-vivo-el-amor',
    title: 'Está Vivo el Amor',
    year: 2023,
    coverImage: '/images/releases/esta-vivo-el-amor.jpg',
    tone: 'night',
  },
];
