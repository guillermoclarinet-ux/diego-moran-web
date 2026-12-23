import type { Localized, LocalizedList } from '@/types/content';
import type { ArtTone } from '@/types/content';

export type ProductCategory = 'apparel' | 'headwear' | 'music';
export type ProductKind = 'tshirt' | 'cap' | 'cd' | 'digital';
export type ProductFormat = 'physical' | 'digital';

export type Product = {
  id: string;
  slug: string;
  category: ProductCategory;
  kind: ProductKind;
  format: ProductFormat;
  name: Localized;
  shortDescription: Localized;
  description: Localized;
  details: LocalizedList;
  /** Precio de venta en pesos colombianos (sin centavos). */
  priceCop: number;
  tone: ArtTone;
  /** Ruta a una foto oficial del producto en /public/images. null = ilustración propia. */
  image: string | null;
  featured: boolean;
};

export const MAX_QTY_PER_PRODUCT = 10;
/** Envío gratis para productos físicos desde este subtotal en COP. */
export const FREE_SHIPPING_THRESHOLD_COP = 150_000;
/** Tarifa plana de envío para productos físicos en COP. */
export const SHIPPING_FEE_COP = 12_000;

/**
 * CATÁLOGO DE EJEMPLO
 * Todos los artículos están marcados como productos de ejemplo para demostrar
 * el funcionamiento de la tienda. Reemplázalos por el catálogo oficial cuando
 * esté disponible. Los precios están en pesos colombianos (COP) y el servidor
 * siempre los recalcula desde este archivo.
 */
export const products: Product[] = [
  {
    id: 'camiseta-el-salsero',
    slug: 'camiseta-el-salsero',
    category: 'apparel',
    kind: 'tshirt',
    format: 'physical',
    name: {
      es: 'Camiseta El Salsero — Edición de ejemplo',
      en: 'The Colombian Salsero T-Shirt — Sample Edition',
    },
    shortDescription: {
      es: 'Camiseta de ejemplo con un diseño gráfico inspirado en el apodo del artista y la energía del Caribe.',
      en: 'Sample T-shirt with a graphic design inspired by the artist’s nickname and the energy of the Caribbean.',
    },
    description: {
      es: 'Producto de demostración creado para probar el catálogo y el flujo de compra. Su diseño gráfico original combina rojo, dorado y tipografía salsera en una pieza de ejemplo que no forma parte de una colección oficial.',
      en: 'Demo product created to test the catalog and the purchase flow. Its original graphic design combines red, gold and salsa-style typography in a sample piece that is not part of an official collection.',
    },
    details: {
      es: [
        'Producto de ejemplo, no oficial.',
        'Color rojo profundo con detalles dorados.',
        'Artículo físico: el envío se calcula en el carrito.',
      ],
      en: [
        'Sample product, not official.',
        'Deep red color with gold details.',
        'Physical item: shipping is calculated in the cart.',
      ],
    },
    priceCop: 89_900,
    tone: 'red',
    image: null,
    featured: true,
  },
  {
    id: 'camiseta-gira-salsa',
    slug: 'camiseta-gira-salsa',
    category: 'apparel',
    kind: 'tshirt',
    format: 'physical',
    name: {
      es: 'Camiseta Gira Salsa — Edición de ejemplo',
      en: 'Salsa Tour T-Shirt — Sample Edition',
    },
    shortDescription: {
      es: 'Camiseta de ejemplo pensada para una supuesta gira: una pieza gráfica de demostración.',
      en: 'Sample T-shirt designed for a fictional tour: a demo graphic piece.',
    },
    description: {
      es: 'Artículo de ejemplo para mostrar las variantes de ropa dentro de la tienda. Su estampado imaginario de gira es solo una referencia visual y no corresponde a una gira real ni a un producto oficial.',
      en: 'Sample item to showcase clothing options in the store. Its imaginary tour print is only a visual reference and does not correspond to a real tour or an official product.',
    },
    details: {
      es: [
        'Producto de ejemplo, no oficial.',
        'Diseño gráfico de demostración en tonos vino y dorado.',
        'Artículo físico: el envío se calcula en el carrito.',
      ],
      en: [
        'Sample product, not official.',
        'Demo graphic design in wine and gold tones.',
        'Physical item: shipping is calculated in the cart.',
      ],
    },
    priceCop: 94_900,
    tone: 'wine',
    image: null,
    featured: false,
  },
  {
    id: 'gorra-dorada',
    slug: 'gorra-dorada',
    category: 'headwear',
    kind: 'cap',
    format: 'physical',
    name: {
      es: 'Gorra Dorada — Edición de ejemplo',
      en: 'Golden Cap — Sample Edition',
    },
    shortDescription: {
      es: 'Gorra de ejemplo en tonos dorados, inspirada en el brillo de la salsa en el escenario.',
      en: 'Sample cap in golden tones, inspired by the shine of salsa on stage.',
    },
    description: {
      es: 'Producto de demostración para probar la compra de accesorios. La gorra dorada es un artículo de ejemplo con ilustración propia y no un producto oficial a la venta.',
      en: 'Demo product to test accessory purchases. The golden cap is a sample item with its own illustration and is not an official product for sale.',
    },
    details: {
      es: [
        'Producto de ejemplo, no oficial.',
        'Color dorado con detalles en contraste.',
        'Artículo físico: el envío se calcula en el carrito.',
      ],
      en: [
        'Sample product, not official.',
        'Golden color with contrasting details.',
        'Physical item: shipping is calculated in the cart.',
      ],
    },
    priceCop: 64_900,
    tone: 'gold',
    image: null,
    featured: true,
  },
  {
    id: 'gorra-negra',
    slug: 'gorra-negra',
    category: 'headwear',
    kind: 'cap',
    format: 'physical',
    name: {
      es: 'Gorra Negra — Edición de ejemplo',
      en: 'Black Cap — Sample Edition',
    },
    shortDescription: {
      es: 'Gorra negra de ejemplo con un toque dorado para llevar el estilo de la noche salsera.',
      en: 'Sample black cap with a golden touch to carry the style of a salsa night.',
    },
    description: {
      es: 'Artículo de demostración creado para completar el catálogo de ejemplo. Su diseño es original de este sitio y no representa mercancía oficial del artista.',
      en: 'Demo item created to complete the sample catalog. Its design is original to this website and does not represent official artist merchandise.',
    },
    details: {
      es: [
        'Producto de ejemplo, no oficial.',
        'Color negro con acento dorado.',
        'Artículo físico: el envío se calcula en el carrito.',
      ],
      en: [
        'Sample product, not official.',
        'Black color with a gold accent.',
        'Physical item: shipping is calculated in the cart.',
      ],
    },
    priceCop: 59_900,
    tone: 'night',
    image: null,
    featured: false,
  },
  {
    id: 'cd-salsa-en-vivo',
    slug: 'cd-salsa-en-vivo',
    category: 'music',
    kind: 'cd',
    format: 'physical',
    name: {
      es: 'CD Salsa en Vivo — Producto de ejemplo',
      en: 'Live Salsa CD — Sample Product',
    },
    shortDescription: {
      es: 'CD de ejemplo para probar la compra de música en formato físico.',
      en: 'Sample CD to test purchasing music in a physical format.',
    },
    description: {
      es: 'Producto musical de demostración. No corresponde a un álbum real del artista ni incluye grabaciones: es un artículo de ejemplo para probar el catálogo y el pago.',
      en: 'Demo music product. It does not correspond to a real album by the artist and does not include recordings: it is a sample item to test the catalog and payment flow.',
    },
    details: {
      es: [
        'Producto de ejemplo, no oficial.',
        'No incluye grabaciones reales.',
        'Artículo físico: el envío se calcula en el carrito.',
      ],
      en: [
        'Sample product, not official.',
        'Does not include real recordings.',
        'Physical item: shipping is calculated in the cart.',
      ],
    },
    priceCop: 49_900,
    tone: 'ember',
    image: null,
    featured: true,
  },
  {
    id: 'album-digital',
    slug: 'album-digital',
    category: 'music',
    kind: 'digital',
    format: 'digital',
    name: {
      es: 'Álbum Digital — Producto de ejemplo',
      en: 'Digital Album — Sample Product',
    },
    shortDescription: {
      es: 'Álbum digital de ejemplo para probar una compra sin envío físico.',
      en: 'Sample digital album to test a purchase with no physical shipping.',
    },
    description: {
      es: 'Producto digital de demostración. El flujo de pago no incluye envío físico; en una tienda en producción se entregaría un enlace de descarga después de confirmar el pago. Este ejemplo no contiene archivos de audio reales.',
      en: 'Demo digital product. The payment flow includes no physical shipping; in a live store a download link would be delivered after payment confirmation. This sample does not contain real audio files.',
    },
    details: {
      es: [
        'Producto de ejemplo, no oficial.',
        'No incluye archivos de audio reales.',
        'Sin envío físico: se calcula envío únicamente para artículos físicos.',
      ],
      en: [
        'Sample product, not official.',
        'Does not include real audio files.',
        'No physical shipping: shipping is calculated only for physical items.',
      ],
    },
    priceCop: 29_900,
    tone: 'red',
    image: null,
    featured: false,
  },
];

const productsById = new Map(products.map((product) => [product.id, product]));
const productsBySlug = new Map(products.map((product) => [product.slug, product]));

export function getProductById(id: string): Product | undefined {
  return productsById.get(id);
}

export function getProductBySlug(slug: string): Product | undefined {
  return productsBySlug.get(slug);
}
