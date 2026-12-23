import { NextResponse, type NextRequest } from 'next/server';
import { getWompiConfig, buildWompiCheckoutUrl } from '@/lib/wompi';
import {
  ORDER_COOKIE_NAME,
  createOrderReference,
  isOrderSigningConfigured,
  orderCookieOptions,
  saveOrder,
  signOrderToken,
  type Order,
} from '@/lib/orders';
import { copToCents, priceCart } from '@/lib/pricing';
import { rateLimit } from '@/lib/rate-limit';
import { getClientIp, isSameOrigin } from '@/lib/request';
import { localizedPath } from '@/lib/seo';
import { checkoutSchema } from '@/lib/store-validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

function errorResponse(error: string, status: number, fields?: Record<string, string>) {
  return NextResponse.json(
    fields ? { ok: false, error, fields } : { ok: false, error },
    { status, headers: NO_STORE },
  );
}

/** Origen público del sitio para construir la URL de retorno de Wompi. */
function getAppOrigin(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // Continúa con el origen de la petición.
    }
  }

  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  const protocol =
    request.headers.get('x-forwarded-proto') ?? request.nextUrl.protocol.replace(':', '');

  return host ? `${protocol}://${host}` : request.nextUrl.origin;
}

/**
 * Crea el pedido:
 * - Valida los datos con Zod y recalcula todos los precios en el servidor.
 * - Firma el pedido en una cookie httpOnly (para mostrar la confirmación).
 * - Si Wompi está configurado, devuelve la URL del Web Checkout con la firma
 *   de integridad; si no, devuelve la ruta del pago simulado de demostración.
 */
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return errorResponse('forbidden', 403);
  }

  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > 20_000) {
    return errorResponse('payload_too_large', 413);
  }

  const ip = getClientIp(request);
  const limit = rateLimit(`checkout:${ip}`, { limit: 12, windowMs: 10 * 60 * 1000 });
  if (!limit.allowed) {
    const response = errorResponse('rate_limited', 429);
    response.headers.set('Retry-After', String(limit.retryAfterSeconds));
    return response;
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return errorResponse('invalid_input', 400);
  }

  const parsed = checkoutSchema.safeParse(payload);
  if (!parsed.success) {
    return errorResponse('invalid_input', 422);
  }

  const { items, customer, locale } = parsed.data;

  // Los precios nunca se toman del navegador: se recalculan con el catálogo del servidor.
  const pricing = priceCart(items);
  if (!pricing.ok) {
    switch (pricing.error) {
      case 'empty_cart':
        return errorResponse('empty_cart', 400);
      case 'product_unavailable':
        return errorResponse('product_unavailable', 409);
      default:
        return errorResponse('invalid_quantity', 400);
    }
  }

  const priced = pricing.order;

  if (priced.physical && customer.address.length < 5) {
    return errorResponse('invalid_input', 422, { address: 'address' });
  }

  if (!isOrderSigningConfigured()) {
    console.error('[checkout] ORDER_TOKEN_SECRET no está configurado.');
    return errorResponse('configuration_error', 503);
  }

  const now = Date.now();
  const reference = createOrderReference(now);
  const wompi = getWompiConfig();
  const mode: Order['mode'] = wompi ? 'wompi' : 'demo';
  const origin = getAppOrigin(request);

  let redirectUrl: string;

  if (wompi) {
    const confirmationUrl = `${origin}${localizedPath(locale, `/tienda/confirmacion/${reference}`)}`;
    redirectUrl = buildWompiCheckoutUrl(wompi, {
      reference,
      amountInCents: copToCents(priced.totalCop),
      currency: 'COP',
      redirectUrl: confirmationUrl,
      customerEmail: customer.email,
      customerFullName: customer.name,
    });
  } else {
    redirectUrl = localizedPath(locale, `/tienda/demo/${reference}`);
  }

  const order: Order = {
    reference,
    mode,
    wompiEnv: wompi?.env ?? null,
    locale,
    createdAt: now,
    items: priced.lines.map((line) => ({
      productId: line.product.id,
      quantity: line.quantity,
      unitPriceCop: line.unitPriceCop,
      lineTotalCop: line.lineTotalCop,
    })),
    customer: {
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      city: customer.city,
      country: customer.country,
      address: priced.physical ? customer.address : '',
    },
    subtotalCop: priced.subtotalCop,
    shippingCop: priced.shippingCop,
    totalCop: priced.totalCop,
    physical: priced.physical,
    status: 'PENDING',
    transactionId: null,
    notified: false,
  };

  let token: string;
  try {
    token = signOrderToken(order);
  } catch (error) {
    console.error('[checkout] No se pudo firmar el pedido:', error);
    return errorResponse('configuration_error', 503);
  }

  saveOrder(order);

  const response = NextResponse.json(
    { ok: true, mode, reference, redirectUrl },
    { headers: NO_STORE },
  );
  response.cookies.set(ORDER_COOKIE_NAME, token, orderCookieOptions());

  return response;
}
