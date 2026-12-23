import { Resend } from 'resend';
import { getProductById } from '@/data/products';
import { formatCop } from './pricing';
import type { Order } from './orders';
import { pickLocalized } from '@/types/content';

const STATUS_LABELS: Record<string, { es: string; en: string }> = {
  PENDING: { es: 'Pendiente', en: 'Pending' },
  APPROVED: { es: 'Aprobado', en: 'Approved' },
  DECLINED: { es: 'Rechazado', en: 'Declined' },
  VOIDED: { es: 'Anulado', en: 'Voided' },
  ERROR: { es: 'Error', en: 'Error' },
  UNKNOWN: { es: 'Por verificar', en: 'To be verified' },
  DEMO_APPROVED: { es: 'Aprobado (demostración)', en: 'Approved (demo)' },
  DEMO_DECLINED: { es: 'Rechazado (demostración)', en: 'Declined (demo)' },
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      case "'":
        return '&#39;';
      default:
        return character;
    }
  });
}

function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function parseRecipients(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((recipient) => recipient.trim())
    .filter(Boolean);
}

function statusLabel(order: Order, lang: 'es' | 'en'): string {
  return STATUS_LABELS[order.status]?.[lang] ?? order.status;
}

function lineName(productId: string, locale: 'es' | 'en'): string {
  const product = getProductById(productId);
  return product ? pickLocalized(product.name, locale) : productId;
}

type OrderLineRow = {
  name: string;
  quantity: number;
  lineTotal: string;
};

function getRows(order: Order, lang: 'es' | 'en'): OrderLineRow[] {
  return order.items.map((item) => ({
    name: lineName(item.productId, lang),
    quantity: item.quantity,
    lineTotal: formatCop(item.lineTotalCop, lang),
  }));
}

export type SendOrderEmailsResult = {
  ok: boolean;
  /** 'skipped' cuando no hay Resend configurado en desarrollo (se registra en consola). */
  skipped?: boolean;
};

function buildTeamOrderEmail(order: Order, transactionId: string | null) {
  const rows: Array<[string, string]> = [
    ['Referencia', order.reference],
    ['Estado', statusLabel(order, 'es')],
    ['Modo de pago', order.mode === 'demo' ? 'Demostración (sin cobro real)' : 'Wompi'],
    ['Fecha del pedido', new Date(order.createdAt).toISOString()],
    ['Nombre', order.customer.name],
    ['Correo electrónico', order.customer.email],
    ['Teléfono', order.customer.phone],
    ['Ciudad', order.customer.city],
    ['País', order.customer.country],
    ['Dirección de entrega', order.physical ? order.customer.address || 'No indicada' : 'No aplica (sin envío físico)'],
    ['ID de transacción', transactionId ?? order.transactionId ?? 'No disponible'],
    ['Idioma del cliente', order.locale === 'es' ? 'Español' : 'Inglés'],
  ];

  const rowsHtml = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:8px 12px 8px 0;color:#77665f;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;width:38%;vertical-align:top;border-bottom:1px solid #efe7dc;">${escapeHtml(label)}</td>
          <td style="padding:8px 0;color:#1c1214;font-size:15px;font-weight:bold;vertical-align:top;border-bottom:1px solid #efe7dc;">${escapeHtml(value)}</td>
        </tr>`,
    )
    .join('');

  const itemsHtml = getRows(order, 'es')
    .map(
      (row) => `
        <tr>
          <td style="padding:9px 10px 9px 0;font-size:14px;color:#1c1214;border-bottom:1px solid #efe7dc;">${escapeHtml(row.name)}</td>
          <td style="padding:9px 10px;font-size:14px;color:#1c1214;text-align:center;border-bottom:1px solid #efe7dc;">${row.quantity}</td>
          <td style="padding:9px 0 9px 10px;font-size:14px;color:#1c1214;text-align:right;font-weight:bold;border-bottom:1px solid #efe7dc;">${escapeHtml(row.lineTotal)}</td>
        </tr>`,
    )
    .join('');

  const demoNote =
    order.mode === 'demo'
      ? `<p style="margin:18px 0 0;padding:12px 14px;background:#fff4e0;border-radius:8px;font-size:13px;line-height:1.6;color:#6b3d00;">Pedido simulado en modo demostración: los artículos son de ejemplo y no se realizó ningún cobro real.</p>`
      : '';

  const subject = `${order.mode === 'demo' ? '[Demostración] ' : ''}Pedido ${order.reference} — ${statusLabel(order, 'es')}`;

  const html = `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:0;background:#f4ece0;font-family:Arial,Helvetica,sans-serif;color:#1c1214;">
    <div style="max-width:660px;margin:0 auto;padding:24px 16px;">
      <div style="background:#120d0e;border-radius:20px 20px 0 0;padding:28px 28px 24px;border-bottom:4px solid #e9b64d;">
        <p style="margin:0;color:#e9b64d;font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;">Diego Morán · Tienda oficial</p>
        <h1 style="margin:10px 0 0;color:#f8f1e7;font-size:28px;line-height:1.15;">Nuevo pedido — ${escapeHtml(order.reference)}</h1>
        <p style="margin:8px 0 0;color:#d2c5b9;font-size:15px;">Estado: <strong style="color:#e9b64d;">${escapeHtml(statusLabel(order, 'es'))}</strong></p>
      </div>
      <div style="background:#ffffff;padding:26px 28px;border-radius:0 0 20px 20px;">
        <table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px;">${rowsHtml}</table>

        <h2 style="margin:24px 0 8px;color:#c91426;font-size:13px;text-transform:uppercase;letter-spacing:1.5px;">Productos</h2>
        <table role="presentation" style="width:100%;border-collapse:collapse;">
          <thead>
            <tr>
              <th style="text-align:left;padding:0 10px 8px 0;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#77665f;">Producto</th>
              <th style="text-align:center;padding:0 10px 8px;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#77665f;">Cant.</th>
              <th style="text-align:right;padding:0 0 8px 10px;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#77665f;">Total</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>

        <table role="presentation" style="width:100%;border-collapse:collapse;margin-top:12px;font-size:15px;">
          <tr>
            <td style="padding:4px 0;color:#77665f;">Subtotal</td>
            <td style="padding:4px 0;text-align:right;color:#1c1214;">${escapeHtml(formatCop(order.subtotalCop, 'es'))}</td>
          </tr>
          <tr>
            <td style="padding:4px 0;color:#77665f;">Envío</td>
            <td style="padding:4px 0;text-align:right;color:#1c1214;">${order.shippingCop === 0 ? 'Gratis' : escapeHtml(formatCop(order.shippingCop, 'es'))}</td>
          </tr>
          <tr>
            <td style="padding:10px 0 0;color:#1c1214;font-weight:bold;font-size:17px;border-top:2px solid #1c1214;">Total</td>
            <td style="padding:10px 0 0;text-align:right;color:#c91426;font-weight:bold;font-size:17px;border-top:2px solid #1c1214;">${escapeHtml(formatCop(order.totalCop, 'es'))}</td>
          </tr>
        </table>
        ${demoNote}
        <p style="margin:22px 0 0;font-size:13px;line-height:1.6;color:#6b5e58;">Responde directamente a este correo si necesitas contactar al cliente (${escapeHtml(order.customer.email)}).</p>
      </div>
      <p style="margin:16px 4px 0;font-size:12px;line-height:1.5;color:#77665f;">Aviso automático generado por la tienda del sitio oficial de Diego Morán.</p>
    </div>
  </body>
</html>`;

  const text = [
    `NUEVO PEDIDO — ${order.reference}`,
    `Estado: ${statusLabel(order, 'es')}`,
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    '',
    'Productos:',
    ...getRows(order, 'es').map((row) => `- ${row.name} x${row.quantity}: ${row.lineTotal}`),
    '',
    `Subtotal: ${formatCop(order.subtotalCop, 'es')}`,
    `Envío: ${order.shippingCop === 0 ? 'Gratis' : formatCop(order.shippingCop, 'es')}`,
    `Total: ${formatCop(order.totalCop, 'es')}`,
    order.mode === 'demo' ? '\nPedido simulado en modo demostración: no se realizó ningún cobro real.' : '',
  ].join('\n');

  return { subject, html, text };
}

function buildCustomerOrderEmail(order: Order) {
  const isEs = order.locale === 'es';
  const isDemo = order.mode === 'demo';
  const rows = getRows(order, order.locale);
  const greetingName = order.customer.name.split(/\s+/)[0] || order.customer.name;

  const intro = isEs
    ? isDemo
      ? 'Recibimos tu pedido de demostración. Todos los artículos son productos de ejemplo y no se realizó ningún cobro real.'
      : 'Recibimos tu pago y tu pedido quedó confirmado. Gracias por apoyar la música de Diego Morán.'
    : isDemo
      ? 'We received your demo order. All items are sample products and no real charge was made.'
      : 'We received your payment and your order is confirmed. Thank you for supporting Diego Morán’s music.';

  const closing = isEs
    ? order.physical
      ? 'El equipo de la tienda te contactará para coordinar la entrega de tu pedido.'
      : 'El equipo de la tienda te contactará por correo con los detalles de tu compra.'
    : order.physical
      ? 'The store team will contact you to arrange delivery of your order.'
      : 'The store team will contact you by email with the details of your purchase.';

  const subject = isEs
    ? isDemo
      ? `Tu pedido de demostración ${order.reference} fue aprobado`
      : `Confirmación de tu pedido ${order.reference}`
    : isDemo
      ? `Your demo order ${order.reference} was approved`
      : `Your order confirmation ${order.reference}`;

  const itemsHtml = rows
    .map(
      (row) => `
      <tr>
        <td style="padding:9px 10px 9px 0;font-size:14px;color:#1c1214;border-bottom:1px solid #efe7dc;">${escapeHtml(row.name)}<br /><span style="color:#77665f;font-size:12px;">× ${row.quantity}</span></td>
        <td style="padding:9px 0 9px 10px;font-size:14px;color:#1c1214;text-align:right;font-weight:bold;border-bottom:1px solid #efe7dc;">${escapeHtml(row.lineTotal)}</td>
      </tr>`,
    )
    .join('');

  const heading = isEs ? `¡Gracias, ${escapeHtml(greetingName)}!` : `Thank you, ${escapeHtml(greetingName)}!`;
  const summaryTitle = isEs ? 'Resumen de tu pedido' : 'Your order summary';
  const subtotalLabel = isEs ? 'Subtotal' : 'Subtotal';
  const shippingLabel = isEs ? 'Envío' : 'Shipping';
  const shippingValue = order.shippingCop === 0 ? (isEs ? 'Gratis' : 'Free') : formatCop(order.shippingCop, order.locale);
  const totalLabel = isEs ? 'Total' : 'Total';
  const refLabel = isEs ? 'Referencia' : 'Reference';
  const statusText = statusLabel(order, order.locale);

  const html = `<!doctype html>
<html lang="${order.locale}">
  <body style="margin:0;padding:0;background:#f4ece0;font-family:Arial,Helvetica,sans-serif;color:#1c1214;">
    <div style="max-width:640px;margin:0 auto;padding:24px 16px;">
      <div style="background:#120d0e;border-radius:20px 20px 0 0;padding:28px 28px 24px;border-bottom:4px solid #e9b64d;">
        <p style="margin:0;color:#e9b64d;font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;">Diego Morán · El Bravo de la Salsa Colombiana</p>
        <h1 style="margin:10px 0 0;color:#f8f1e7;font-size:28px;line-height:1.15;">${heading}</h1>
      </div>
      <div style="background:#ffffff;padding:26px 28px;border-radius:0 0 20px 20px;">
        <p style="margin:0 0 18px;font-size:16px;line-height:1.65;">${escapeHtml(intro)}</p>
        <div style="background:#f8f4ee;border-radius:12px;padding:16px 18px;">
          <p style="margin:0 0 10px;font-size:12px;letter-spacing:1.2px;text-transform:uppercase;color:#77665f;font-weight:bold;">${escapeHtml(summaryTitle)}</p>
          <table role="presentation" style="width:100%;border-collapse:collapse;">${itemsHtml}</table>
          <table role="presentation" style="width:100%;border-collapse:collapse;margin-top:10px;font-size:14px;">
            <tr><td style="padding:3px 0;color:#77665f;">${escapeHtml(subtotalLabel)}</td><td style="padding:3px 0;text-align:right;color:#1c1214;">${escapeHtml(formatCop(order.subtotalCop, order.locale))}</td></tr>
            <tr><td style="padding:3px 0;color:#77665f;">${escapeHtml(shippingLabel)}</td><td style="padding:3px 0;text-align:right;color:#1c1214;">${escapeHtml(shippingValue)}</td></tr>
            <tr><td style="padding:9px 0 0;border-top:2px solid #1c1214;font-weight:bold;font-size:16px;">${escapeHtml(totalLabel)}</td><td style="padding:9px 0 0;border-top:2px solid #1c1214;text-align:right;font-weight:bold;font-size:16px;color:#c91426;">${escapeHtml(formatCop(order.totalCop, order.locale))}</td></tr>
          </table>
        </div>
        <p style="margin:16px 0 0;font-size:13px;line-height:1.7;color:#6b5e58;">${escapeHtml(refLabel)}: <strong style="color:#1c1214;">${escapeHtml(order.reference)}</strong><br />${escapeHtml(isEs ? 'Estado' : 'Status')}: <strong style="color:#1c1214;">${escapeHtml(statusText)}</strong></p>
        <p style="margin:16px 0 0;font-size:14px;line-height:1.65;">${escapeHtml(closing)}</p>
      </div>
      <p style="margin:16px 4px 0;font-size:12px;line-height:1.5;color:#77665f;">Diego Morán · El Bravo de la Salsa Colombiana</p>
    </div>
  </body>
</html>`;

  const text = [
    isEs ? `¡Gracias, ${greetingName}!` : `Thank you, ${greetingName}!`,
    '',
    intro,
    '',
    summaryTitle,
    ...rows.map((row) => `- ${row.name} x${row.quantity}: ${row.lineTotal}`),
    `${subtotalLabel}: ${formatCop(order.subtotalCop, order.locale)}`,
    `${shippingLabel}: ${shippingValue}`,
    `${totalLabel}: ${formatCop(order.totalCop, order.locale)}`,
    '',
    `${refLabel}: ${order.reference}`,
    `${isEs ? 'Estado' : 'Status'}: ${statusText}`,
    '',
    closing,
  ].join('\n');

  return { subject, html, text };
}

/**
 * Envía el aviso interno de un pedido aprobado y la confirmación al cliente.
 * Sin credenciales de Resend: en desarrollo se registra en consola y se da por
 * simulado; en producción devuelve ok:false para poder reintentar.
 */
export async function sendOrderEmails(
  order: Order,
  transactionId: string | null,
): Promise<SendOrderEmailsResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  const recipients = parseRecipients(process.env.ORDER_TO_EMAIL ?? process.env.BOOKING_TO_EMAIL);

  if (!apiKey || !from || recipients.length === 0) {
    if (process.env.NODE_ENV !== 'production') {
      console.info(
        `[mail:dev] Pedido ${order.reference} (${singleLine(order.customer.name)} / ${order.customer.email}) — estado ${order.status}, total ${formatCop(order.totalCop, 'es')}. Configura RESEND_API_KEY, RESEND_FROM_EMAIL y ORDER_TO_EMAIL para enviar correos reales.`,
      );
      return { ok: true, skipped: true };
    }

    return { ok: false };
  }

  const resend = new Resend(apiKey);
  const teamEmail = buildTeamOrderEmail(order, transactionId);
  const customerEmail = buildCustomerOrderEmail(order);

  try {
    const teamResult = await resend.emails.send({
      from,
      to: recipients,
      replyTo: order.customer.email,
      subject: teamEmail.subject,
      html: teamEmail.html,
      text: teamEmail.text,
    });

    if (teamResult.error) {
      console.error('[mail] Error enviando aviso interno del pedido:', teamResult.error.message);
      return { ok: false };
    }

    const customerResult = await resend.emails.send({
      from,
      to: [order.customer.email],
      subject: customerEmail.subject,
      html: customerEmail.html,
      text: customerEmail.text,
    });

    if (customerResult.error) {
      console.error('[mail] Error enviando confirmación del pedido al cliente:', customerResult.error.message);
    }

    return { ok: true };
  } catch (error) {
    console.error('[mail] Error inesperado enviando correos del pedido:', error);
    return { ok: false };
  }
}
