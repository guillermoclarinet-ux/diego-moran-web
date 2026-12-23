import type { Localized } from '@/types/content';

export type GalleryItem = {
  id: string;
  /** Ruta a la foto oficial en /public/images. Déjala en null para mostrar el marcador de diseño. */
  image: string | null;
  caption: Localized;
  alt: Localized;
  /** 'tall' ocupa dos filas en escritorio; 'wide' ocupa dos columnas. */
  shape: 'tall' | 'wide' | 'square';
  tone: 'red' | 'gold' | 'wine' | 'night' | 'ember' | 'ivory';
};

/**
 * GALERÍA DE FOTOS
 * Añade aquí las fotos oficiales. Mientras image sea null, la galería muestra
 * espacios de diseño propio con el rótulo "material oficial en preparación".
 */
export const gallery: GalleryItem[] = [
  {
    id: 'retrato',
    image: null,
    caption: { es: 'Retrato oficial', en: 'Official portrait' },
    alt: { es: 'Retrato oficial de Diego Morán', en: 'Official portrait of Diego Morán' },
    shape: 'tall',
    tone: 'red',
  },
  {
    id: 'escenario',
    image: null,
    caption: { es: 'Sobre el escenario', en: 'On stage' },
    alt: { es: 'Diego Morán cantando en el escenario', en: 'Diego Morán singing on stage' },
    shape: 'square',
    tone: 'gold',
  },
  {
    id: 'orquesta',
    image: null,
    caption: { es: 'Con la orquesta', en: 'With the orchestra' },
    alt: { es: 'Diego Morán junto a una orquesta de salsa', en: 'Diego Morán alongside a salsa orchestra' },
    shape: 'wide',
    tone: 'night',
  },
  {
    id: 'publico',
    image: null,
    caption: { es: 'Público y sabor', en: 'Crowd and flavor' },
    alt: { es: 'Público disfrutando de un concierto de Diego Morán', en: 'Audience enjoying a Diego Morán concert' },
    shape: 'square',
    tone: 'wine',
  },
  {
    id: 'estudio',
    image: null,
    caption: { es: 'En el estudio', en: 'In the studio' },
    alt: { es: 'Diego Morán durante una grabación', en: 'Diego Morán during a recording session' },
    shape: 'tall',
    tone: 'ember',
  },
  {
    id: 'backstage',
    image: null,
    caption: { es: 'Detrás del show', en: 'Behind the show' },
    alt: { es: 'Diego Morán entre bambalinas antes de un concierto', en: 'Diego Morán backstage before a concert' },
    shape: 'square',
    tone: 'ivory',
  },
  {
    id: 'evento',
    image: null,
    caption: { es: 'Evento privado', en: 'Private event' },
    alt: { es: 'Diego Morán en una presentación privada', en: 'Diego Morán at a private performance' },
    shape: 'wide',
    tone: 'red',
  },
  {
    id: 'firma',
    image: null,
    caption: { es: 'Encuentro con fans', en: 'Meeting fans' },
    alt: { es: 'Diego Morán compartiendo con sus seguidores', en: 'Diego Morán sharing with his fans' },
    shape: 'square',
    tone: 'gold',
  },
];
