import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { AppLocale } from '@/types/content';
import type { WompiEnv } from './wompi';

export const ORDER_COOKIE_NAME = 'dm_order_token';
export const ORDER_COOKIE_MAX_AGE_SECONDS = 24 * 60 * 60;
/** Tiempo de vida de los pedidos en memoria (para webhooks y correos). */
const ORDER_TTL_MS = ORDER_COOKIE_MAX_AGE_SECONDS * 1000;
const MAX_STORED_ORDERS = 5000;

export type OrderStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'DECLINED'
  | 'VOIDED'
  | 'ERROR'
  | 'UNKNOWN'
  | 'DEMO_APPROVED'
  | 'DEMO_DECLINED';

export type OrderCustomer = {
  name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  address: string;
};

export type OrderLine = {
  productId: string;
  quantity: number;
  unitPriceCop: number;
  lineTotalCop: number;
};

export type Order = {
  reference: string;
  mode: 'wompi' | 'demo';
  /** Entorno de Wompi usado al crear el pedido (para consultar con la API correcta). */
  wompiEnv: WompiEnv | null;
  locale: AppLocale;
  createdAt: number;
  items: OrderLine[];
  customer: OrderCustomer;
  subtotalCop: number;
  shippingCop: number;
  totalCop: number;
  physical: boolean;
  status: OrderStatus;
  transactionId: string | null;
  /** Marca de idempotencia: evita enviar dos veces los correos del pedido. */
  notified: boolean;
};

/* -------------------------------------------------------------------------- */
/* Almacén en memoria                                                          */
/* -------------------------------------------------------------------------- */

type OrderStoreGlobal = typeof globalThis & {
  __dmOrderStore?: Map<string, Order>;
};

const globalStore = globalThis as OrderStoreGlobal;
const orderStore = (globalStore.__dmOrderStore ??= new Map<string, Order>());

function pruneOrders(now = Date.now()): void {
  for (const [reference, order] of orderStore) {
    if (now - order.createdAt > ORDER_TTL_MS) orderStore.delete(reference);
  }

  // Si aún crece demasiado, se descartan los pedidos más antiguos (Map conserva orden de inserción).
  while (orderStore.size > MAX_STORED_ORDERS) {
    const oldest = orderStore.keys().next().value;
    if (typeof oldest !== 'string') break;
    orderStore.delete(oldest);
  }
}

/**
 * Guarda una copia del pedido en memoria.
 * Nota: en un despliegue serverless con varias instancias este almacén es por
 * instancia. La cookie firmada conserva los detalles en el navegador y el
 * webhook siempre vuelve a consultar la transacción en Wompi.
 */
export function saveOrder(order: Order): void {
  pruneOrders();
  orderStore.set(order.reference, { ...order, customer: { ...order.customer }, items: order.items.map((item) => ({ ...item })) });
}

export function getOrder(reference: string): Order | null {
  const order = orderStore.get(reference);
  if (!order) return null;
  if (Date.now() - order.createdAt > ORDER_TTL_MS) {
    orderStore.delete(reference);
    return null;
  }
  return order;
}

export function updateOrder(reference: string, patch: Partial<Order>): Order | null {
  const current = orderStore.get(reference);
  if (!current) return null;

  const next: Order = { ...current, ...patch };
  orderStore.set(reference, next);
  return next;
}

/**
 * Marca el pedido como notificado. Devuelve true solo la primera vez,
 * lo que garantiza que los correos se envíen una única vez.
 */
export function claimOrderNotification(reference: string): boolean {
  const current = orderStore.get(reference);
  if (!current) return false;
  if (current.notified) return false;
  orderStore.set(reference, { ...current, notified: true });
  return true;
}

/** Revierte la marca si el envío de correos falló, para permitir reintentos. */
export function releaseOrderNotification(reference: string): void {
  const current = orderStore.get(reference);
  if (!current) return;
  orderStore.set(reference, { ...current, notified: false });
}

/* -------------------------------------------------------------------------- */
/* Referencia y cookie firmada                                                 */
/* -------------------------------------------------------------------------- */

/** Genera una referencia única y compatible con Wompi: DM-<base36>-<hex>. */
export function createOrderReference(now = Date.now()): string {
  const stamp = now.toString(36).toUpperCase();
  const random = randomBytes(3).toString('hex').toUpperCase();
  return `DM-${stamp}-${random}`;
}

function getOrderSecret(): string | null {
  const secret = process.env.ORDER_TOKEN_SECRET?.trim();
  if (secret && secret.length >= 16) return secret;

  if (process.env.NODE_ENV !== 'production') {
    return 'dev-only-order-token-secret-do-not-use-in-production';
  }

  return null;
}

export function isOrderSigningConfigured(): boolean {
  return getOrderSecret() !== null;
}

function signPayload(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('hex');
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    value === 'PENDING' ||
    value === 'APPROVED' ||
    value === 'DECLINED' ||
    value === 'VOIDED' ||
    value === 'ERROR' ||
    value === 'UNKNOWN' ||
    value === 'DEMO_APPROVED' ||
    value === 'DEMO_DECLINED'
  );
}

function parseOrderTokenPayload(value: unknown): Order | null {
  if (typeof value !== 'object' || value === null) return null;
  const raw = value as Record<string, unknown>;

  if (typeof raw.reference !== 'string' || !/^DM-[A-Z0-9-]{4,40}$/.test(raw.reference)) return null;
  if (raw.mode !== 'wompi' && raw.mode !== 'demo') return null;
  if (raw.locale !== 'es' && raw.locale !== 'en') return null;
  if (raw.wompiEnv !== 'test' && raw.wompiEnv !== 'prod' && raw.wompiEnv !== null) return null;
  if (typeof raw.createdAt !== 'number' || !Number.isFinite(raw.createdAt)) return null;
  if (typeof raw.subtotalCop !== 'number' || typeof raw.shippingCop !== 'number') return null;
  if (typeof raw.totalCop !== 'number' || raw.totalCop < 0) return null;
  if (typeof raw.physical !== 'boolean') return null;
  if (!isOrderStatus(raw.status)) return null;
  if (raw.transactionId !== null && typeof raw.transactionId !== 'string') return null;
  if (!Array.isArray(raw.items) || raw.items.length === 0) return null;

  const items: OrderLine[] = [];
  for (const entry of raw.items) {
    if (typeof entry !== 'object' || entry === null) return null;
    const item = entry as Record<string, unknown>;
    if (
      typeof item.productId !== 'string' ||
      typeof item.quantity !== 'number' ||
      typeof item.unitPriceCop !== 'number' ||
      typeof item.lineTotalCop !== 'number'
    ) {
      return null;
    }
    items.push({
      productId: item.productId,
      quantity: item.quantity,
      unitPriceCop: item.unitPriceCop,
      lineTotalCop: item.lineTotalCop,
    });
  }

  if (typeof raw.customer !== 'object' || raw.customer === null) return null;
  const customerRaw = raw.customer as Record<string, unknown>;
  const customerFields = ['name', 'email', 'phone', 'city', 'country', 'address'] as const;
  for (const field of customerFields) {
    if (typeof customerRaw[field] !== 'string') return null;
  }

  return {
    reference: raw.reference,
    mode: raw.mode,
    wompiEnv: raw.wompiEnv,
    locale: raw.locale,
    createdAt: raw.createdAt,
    items,
    customer: {
      name: customerRaw.name as string,
      email: customerRaw.email as string,
      phone: customerRaw.phone as string,
      city: customerRaw.city as string,
      country: customerRaw.country as string,
      address: customerRaw.address as string,
    },
    subtotalCop: raw.subtotalCop,
    shippingCop: raw.shippingCop,
    totalCop: raw.totalCop,
    physical: raw.physical,
    status: raw.status,
    transactionId: raw.transactionId,
    notified: false,
  };
}

/** Firma el pedido en un token opaco para la cookie httpOnly. */
export function signOrderToken(order: Order): string {
  const secret = getOrderSecret();
  if (!secret) throw new Error('ORDER_TOKEN_SECRET is not configured');

  // En la cookie solo se guarda lo necesario para mostrar la confirmación.
  const payload = {
    reference: order.reference,
    mode: order.mode,
    wompiEnv: order.wompiEnv,
    locale: order.locale,
    createdAt: order.createdAt,
    items: order.items,
    customer: order.customer,
    subtotalCop: order.subtotalCop,
    shippingCop: order.shippingCop,
    totalCop: order.totalCop,
    physical: order.physical,
    status: order.status,
    transactionId: order.transactionId,
  };

  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signPayload(encoded, secret);
  return `${encoded}.${signature}`;
}

/** Verifica firma y estructura del token. Devuelve null si es inválido o fue alterado. */
export function verifyOrderToken(token: string): Order | null {
  const secret = getOrderSecret();
  if (!secret) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  if (!encoded || !/^[a-f0-9]{64}$/.test(signature)) return null;

  const expected = Buffer.from(signPayload(encoded, secret), 'hex');
  const received = Buffer.from(signature, 'hex');
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;

  try {
    const json = Buffer.from(encoded, 'base64url').toString('utf8');
    const parsed: unknown = JSON.parse(json);
    return parseOrderTokenPayload(parsed);
  } catch {
    return null;
  }
}

export function orderCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ORDER_COOKIE_MAX_AGE_SECONDS,
  };
}
