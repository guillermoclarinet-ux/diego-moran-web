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
    image: '/images/dsc09013-editar.jpg',
    caption: { es: 'Retrato oficial', en: 'Official portrait' },
    alt: { es: 'Retrato oficial de Diego Morán', en: 'Official portrait of Diego Morán' },
    shape: 'tall',
    tone: 'red',
  },
  {
    id: 'orquesta',
    image: '/images/orquesta.jpg',
    caption: { es: 'Con la orquesta', en: 'With the orchestra' },
    alt: { es: 'Diego Morán junto a una orquesta de salsa', en: 'Diego Morán alongside a salsa orchestra' },
    shape: 'wide',
    tone: 'night',
  },
  {
    id: 'con-la-guacharaca',
    image: '/images/dsc09071-editar.jpg',
    caption: { es: 'Con la guacharaca', en: 'With the guacharaca' },
    alt: {
      es: 'Diego Morán de esmoquin sosteniendo una guacharaca',
      en: 'Diego Morán in a tuxedo holding a guacharaca',
    },
    shape: 'tall',
    tone: 'ember',
  },
  {
    id: 'chaleco-de-rayas',
    image: '/images/dsc08981-editar-1.jpg',
    caption: { es: 'Chaleco de rayas', en: 'Pinstripe vest' },
    alt: {
      es: 'Diego Morán con chaleco negro de rayas, sonriendo y señalando hacia la cámara con ambas manos',
      en: 'Diego Morán in a black pinstripe vest, smiling and pointing at the camera with both hands',
    },
    shape: 'tall',
    tone: 'gold',
  },
  {
    id: 'blazer-de-cuadros',
    image: '/images/dsc09160-editar.jpg',
    caption: { es: 'Blazer de cuadros', en: 'Plaid blazer' },
    alt: {
      es: 'Diego Morán con blazer de cuadros azul, camisa blanca y jeans oscuros',
      en: 'Diego Morán wearing a blue plaid blazer, white shirt and dark jeans',
    },
    shape: 'tall',
    tone: 'ivory',
  },
  {
    id: 'perfil-con-guacharaca',
    image: '/images/dsc09174-editar-1.jpg',
    caption: { es: 'Perfil con guacharaca', en: 'Profile with guacharaca' },
    alt: {
      es: 'Primer plano de perfil de Diego Morán con blazer de cuadros azul sosteniendo una guacharaca a la altura del rostro',
      en: 'Close-up profile of Diego Morán in a blue plaid blazer holding a guacharaca at face level',
    },
    shape: 'tall',
    tone: 'gold',
  },
  {
    id: 'pose-con-la-guacharaca',
    image: '/images/dsc09202-editar.jpg',
    caption: { es: 'Pose con la guacharaca', en: 'Guacharaca pose' },
    alt: {
      es: 'Diego Morán con blazer de cuadros azul y pantalón blanco, sosteniendo una guacharaca bajo el brazo y señalándola con la otra mano',
      en: 'Diego Morán in a blue plaid blazer and white trousers, holding a guacharaca under one arm and pointing at it with the other hand',
    },
    shape: 'tall',
    tone: 'red',
  },
  {
    id: 'blazer-azul-claro',
    image: '/images/dsc09244-editar.jpg',
    caption: { es: 'Blazer azul claro', en: 'Light blue blazer' },
    alt: {
      es: 'Diego Morán con blazer azul claro, camisa blanca y pantalón blanco, apuntando hacia el frente',
      en: 'Diego Morán in a light blue blazer, white shirt and white trousers, pointing forward',
    },
    shape: 'tall',
    tone: 'wine',
  },
  {
    id: 'retrato-en-interior',
    image: '/images/img-1086-1.jpg',
    caption: { es: 'Retrato en interior', en: 'Indoor portrait' },
    alt: {
      es: 'Diego Morán con blazer de cuadros azul y camisa blanca, de pie con los brazos abiertos en un salón de paredes oscuras',
      en: 'Diego Morán in a blue plaid blazer and white shirt, standing with his arms open in a room with dark walls',
    },
    shape: 'tall',
    tone: 'ember',
  },
  {
    id: 'chaleco-negro',
    image: '/images/dsc08973-editar.jpg',
    caption: { es: 'Chaleco negro', en: 'Black vest' },
    alt: {
      es: 'Diego Morán con chaleco negro de rayas y camisa negra, con una mano en el pecho, sobre fondo azul',
      en: 'Diego Morán in a black pinstripe vest and black shirt, one hand on his chest, against a blue backdrop',
    },
    shape: 'square',
    tone: 'red',
  },
  {
    id: 'cuerpo-completo',
    image: '/images/dsc08991-editar.jpg',
    caption: { es: 'Cuerpo completo', en: 'Full-length portrait' },
    alt: {
      es: 'Diego Morán de cuerpo completo con chaleco negro de rayas y camisa negra, sobre fondo gris claro',
      en: 'Full-length portrait of Diego Morán in a black pinstripe vest and black shirt on a light grey backdrop',
    },
    shape: 'tall',
    tone: 'gold',
  },
  {
    id: 'chaleco-gris-y-corbatin',
    image: '/images/dsc09002-editar.jpg',
    caption: { es: 'Chaleco gris y corbatín', en: 'Grey vest and bow tie' },
    alt: {
      es: 'Diego Morán con chaleco gris, camisa negra y corbatín plateado, con las manos en el pecho, sobre fondo azul',
      en: 'Diego Morán in a grey vest, black shirt and silver bow tie, hands on his chest, against a blue backdrop',
    },
    shape: 'tall',
    tone: 'wine',
  },
  {
    id: 'esmoquin',
    image: '/images/dsc09014-editar-1.jpg',
    caption: { es: 'Esmoquin', en: 'Tuxedo' },
    alt: {
      es: 'Diego Morán con esmoquin negro, chaleco gris y corbatín, inclinado y apuntando hacia la cámara con ambas manos',
      en: 'Diego Morán in a black tuxedo, grey vest and bow tie, leaning in and pointing at the camera with both hands',
    },
    shape: 'square',
    tone: 'night',
  },
  {
    id: 'retrato-con-corbatin',
    image: '/images/dsc08993-editar.jpg',
    caption: { es: 'Retrato con corbatín', en: 'Bow tie portrait' },
    alt: {
      es: 'Diego Morán con chaleco gris, camisa negra y corbatín plateado, de pie sobre fondo azul',
      en: 'Diego Morán in a grey vest, black shirt and silver bow tie, standing against a blue backdrop',
    },
    shape: 'wide',
    tone: 'gold',
  },
  {
    id: 'manos-abiertas',
    image: '/images/dsc09255-editar.jpg',
    caption: { es: 'Manos abiertas', en: 'Open hands' },
    alt: {
      es: 'Diego Morán con blazer azul claro y camisa blanca, extendiendo ambas manos hacia la cámara',
      en: 'Diego Morán in a light blue blazer and white shirt, extending both hands toward the camera',
    },
    shape: 'square',
    tone: 'ivory',
  },
];
