import { NextResponse, type NextRequest } from 'next/server';
import { notifyOrderApproved } from '@/lib/order-notifications';
import { getOrder, updateOrder, type OrderStatus } from '@/lib/orders';
import { copToCents } from '@/lib/pricing';
import {
  fetchWompiTransaction,
  getWompiConfig,
  summarizeWompiEvent,
  verifyWompiEventSignature,
} from '@/lib/wompi';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

const KNOWN_STATUSES = new Set<OrderStatus>([
  'APPROVED',
  'DECLINED',
  'VOIDED',
  'ERROR',
  'PENDING',
  'UNKNOWN',
]);

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

/**
 * Webhook de Wompi (eventos de transacción).
 * 1. Verifica el checksum del evento con WOMPI_EVENTS_SECRET.
 * 2. No confía en el cuerpo: consulta la transacción en la API de Wompi.
 * 3. Si el monto y la moneda coinciden con el pedido, actualiza su estado.
 * 4. Si la transacción quedó APPROVED, envía los correos (una única vez).
 *
 * Respuestas: 200 eventos procesados o ignorados; 401 firma inválida;
 * 502 si la API de Wompi no responde (para que Wompi reintente);
 * 503 si faltan variables de entorno.
 */
export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > 100_000) {
    return json({ ok: false, error: 'payload_too_large' }, 413);
  }

  let event: unknown;
  try {
    event = await request.json();
  } catch {
    return json({ ok: false, error: 'invalid_json' }, 400);
  }

  const eventsSecret = process.env.WOMPI_EVENTS_SECRET?.trim();
  const config = getWompiConfig();

  if (!eventsSecret || !config) {
    console.error('[wompi:webhook] Faltan variables de entorno de Wompi (eventos/llaves).');
    return json({ ok: false, error: 'not_configured' }, 503);
  }

  if (!verifyWompiEventSignature(event, eventsSecret)) {
    console.warn('[wompi:webhook] Firma de evento inválida.');
    return json({ ok: false, error: 'invalid_signature' }, 401);
  }

  const summary = summarizeWompiEvent(event);

  if (summary.event !== 'transaction.updated' || !summary.transactionId) {
    return json({ ok: true, ignored: true });
  }

  const lookup = await fetchWompiTransaction(config, summary.transactionId);
  if (!lookup.ok) {
    return json({ ok: false, error: 'transaction_lookup_failed' }, 502);
  }

  const transaction = lookup.transaction;
  const status: OrderStatus = KNOWN_STATUSES.has(transaction.status as OrderStatus)
    ? (transaction.status as OrderStatus)
    : 'UNKNOWN';

  const order = getOrder(transaction.reference);

  if (!order) {
    // El pedido no está en esta instancia (por ejemplo, arranque en frío en serverless).
    // La transacción ya quedó verificada; la confirmación del cliente se resuelve al consultar la API.
    console.warn(
      `[wompi:webhook] Transacción ${transaction.id} (${transaction.reference}) sin pedido en memoria.`,
    );
    return json({ ok: true, tracked: false, status });
  }

  if (transaction.currency !== 'COP' || transaction.amount_in_cents !== copToCents(order.totalCop)) {
    console.error(
      `[wompi:webhook] Monto o moneda no coinciden para ${order.reference}: esperado ${copToCents(order.totalCop)} COP, recibido ${transaction.amount_in_cents} ${transaction.currency}.`,
    );
    return json({ ok: true, ignored: true, reason: 'amount_mismatch' });
  }

  updateOrder(order.reference, { status, transactionId: transaction.id });

  let notified = false;
  if (status === 'APPROVED') {
    notified = await notifyOrderApproved(order.reference, transaction.id);
  }

  return json({ ok: true, reference: order.reference, status, notified });
}
