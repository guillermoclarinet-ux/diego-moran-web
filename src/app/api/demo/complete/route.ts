import { NextResponse, type NextRequest } from 'next/server';
import { notifyOrderApproved } from '@/lib/order-notifications';
import {
  ORDER_COOKIE_NAME,
  getOrder,
  orderCookieOptions,
  saveOrder,
  signOrderToken,
  updateOrder,
  verifyOrderToken,
  type Order,
} from '@/lib/orders';
import { rateLimit } from '@/lib/rate-limit';
import { getClientIp, isSameOrigin } from '@/lib/request';
import { localizedPath } from '@/lib/seo';
import { demoCompleteSchema } from '@/lib/store-validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

function errorResponse(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status, headers: NO_STORE });
}

/**
 * Resuelve un pago simulado del modo demostración (solo cuando Wompi no está
 * configurado). Actualiza el estado del pedido, dispara los correos si se
 * aprueba y devuelve la URL de confirmación.
 */
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return errorResponse('forbidden', 403);
  }

  const limit = rateLimit(`demo:${getClientIp(request)}`, { limit: 30, windowMs: 10 * 60 * 1000 });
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

  const parsed = demoCompleteSchema.safeParse(payload);
  if (!parsed.success) {
    return errorResponse('invalid_input', 422);
  }

  const { reference, outcome } = parsed.data;

  const token = request.cookies.get(ORDER_COOKIE_NAME)?.value;
  const tokenOrder = token ? verifyOrderToken(token) : null;
  const stored = getOrder(reference);
  const order = stored ?? (tokenOrder?.reference === reference ? tokenOrder : null);

  if (!order) {
    return errorResponse('order_not_found', 404);
  }

  if (order.mode !== 'demo') {
    return errorResponse('not_demo', 409);
  }

  const status = outcome === 'approved' ? 'DEMO_APPROVED' : 'DEMO_DECLINED';
  const updated: Order = { ...order, status };

  if (stored) updateOrder(reference, { status });
  else saveOrder(updated);

  if (status === 'DEMO_APPROVED') {
    await notifyOrderApproved(reference, null, updated);
  }

  const response = NextResponse.json(
    {
      ok: true,
      status,
      redirectUrl: localizedPath(updated.locale, `/tienda/confirmacion/${reference}`),
    },
    { headers: NO_STORE },
  );

  // Refresca la cookie con el nuevo estado para que la confirmación sea consistente.
  try {
    response.cookies.set(ORDER_COOKIE_NAME, signOrderToken(updated), orderCookieOptions());
  } catch {
    // La confirmación también consulta el almacén del servidor.
  }

  return response;
}
