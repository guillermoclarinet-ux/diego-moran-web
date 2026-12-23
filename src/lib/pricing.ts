import {
  FREE_SHIPPING_THRESHOLD_COP,
  MAX_QTY_PER_PRODUCT,
  SHIPPING_FEE_COP,
  getProductById,
  type Product,
} from '@/data/products';

export type CartInputItem = {
  productId: string;
  quantity: number;
};

export type PricedLine = {
  product: Product;
  quantity: number;
  unitPriceCop: number;
  lineTotalCop: number;
};

export type PricedOrder = {
  lines: PricedLine[];
  itemCount: number;
  subtotalCop: number;
  shippingCop: number;
  totalCop: number;
  physical: boolean;
  currency: 'COP';
};

export type PricingResult =
  | { ok: true; order: PricedOrder }
  | { ok: false; error: 'empty_cart' | 'product_unavailable' | 'invalid_quantity' };

/**
 * Única fuente de verdad para precios, cantidades y envío.
 * El cliente la usa para mostrar totales y el servidor la vuelve a ejecutar
 * en /api/checkout: nunca se confía en precios enviados por el navegador.
 */
export function priceCart(items: CartInputItem[]): PricingResult {
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, error: 'empty_cart' };
  }

  const quantities = new Map<string, number>();

  for (const item of items) {
    if (!item || typeof item.productId !== 'string' || typeof item.quantity !== 'number') {
      return { ok: false, error: 'invalid_quantity' };
    }

    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      return { ok: false, error: 'invalid_quantity' };
    }

    const product = getProductById(item.productId);
    if (!product) {
      return { ok: false, error: 'product_unavailable' };
    }

    const nextQuantity = (quantities.get(item.productId) ?? 0) + item.quantity;
    if (nextQuantity > MAX_QTY_PER_PRODUCT) {
      return { ok: false, error: 'invalid_quantity' };
    }

    quantities.set(item.productId, nextQuantity);
  }

  const lines: PricedLine[] = [];

  for (const [productId, quantity] of quantities) {
    const product = getProductById(productId);
    if (!product) return { ok: false, error: 'product_unavailable' };

    lines.push({
      product,
      quantity,
      unitPriceCop: product.priceCop,
      lineTotalCop: product.priceCop * quantity,
    });
  }

  const subtotalCop = lines.reduce((total, line) => total + line.lineTotalCop, 0);
  const itemCount = lines.reduce((total, line) => total + line.quantity, 0);
  const physical = lines.some((line) => line.product.format === 'physical');

  const shippingCop =
    physical && subtotalCop < FREE_SHIPPING_THRESHOLD_COP ? SHIPPING_FEE_COP : 0;

  return {
    ok: true,
    order: {
      lines,
      itemCount,
      subtotalCop,
      shippingCop,
      totalCop: subtotalCop + shippingCop,
      physical,
      currency: 'COP',
    },
  };
}

/** Wompi expresa todos los montos en centavos, incluido COP. */
export function copToCents(cop: number): number {
  return Math.round(cop * 100);
}

/** Formatea un valor en pesos colombianos sin decimales. */
export function formatCop(valueCop: number, locale: 'es' | 'en' = 'es'): string {
  return new Intl.NumberFormat(locale === 'es' ? 'es-CO' : 'en-US', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(valueCop);
}
