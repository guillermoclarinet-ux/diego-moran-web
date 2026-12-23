import { Resend } from 'resend';
import type { LeadData } from './validation';

const EVENT_LABELS: Record<string, string> = {
  wedding: 'Boda',
  corporate: 'Evento corporativo',
  concert: 'Concierto o festival',
  birthday: 'Cumpleaños o aniversario',
  private: 'Evento privado',
  other: 'Otro',
};

const BUDGET_LABELS: Record<string, string> = {
  undecided: 'Aún por definir',
  under10: 'Menos de $10 millones COP',
  '10to25': 'Entre $10 y $25 millones COP',
  '25to50': 'Entre $25 y $50 millones COP',
  over50: 'Más de $50 millones COP',
  other: 'Otro / prefiero comentarlo',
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

function formatEventDate(value: string, locale: 'es' | 'en'): string {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return new Intl.DateTimeFormat(locale === 'es' ? 'es-CO' : 'en-US', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(date);
}

function buildTeamEmail(data: LeadData) {
  const rows: Array<[string, string]> = [
    ['Nombre', data.name],
    ['Empresa o entidad', data.company || 'No indicada'],
    ['Correo electrónico', data.email],
    ['Teléfono', data.phone],
    ['Tipo de evento', EVENT_LABELS[data.eventType] ?? data.eventType],
    ['Fecha del evento', formatEventDate(data.eventDate, 'es')],
    ['Ciudad', data.city],
    ['País', data.country],
    ['Presupuesto', data.budget ? (BUDGET_LABELS[data.budget] ?? data.budget) : 'No indicado'],
    ['Idioma del sitio', data.locale === 'es' ? 'Español' : 'Inglés'],
  ];

  const rowsHtml = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:9px 12px 9px 0;color:#77665f;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;width:38%;vertical-align:top;border-bottom:1px solid #efe7dc;">${escapeHtml(label)}</td>
          <td style="padding:9px 0;color:#1c1214;font-size:15px;font-weight:bold;vertical-align:top;border-bottom:1px solid #efe7dc;">${escapeHtml(value)}</td>
        </tr>`,
    )
    .join('');

  const subject = `Nueva solicitud de contratación — ${singleLine(data.name)}`;

  const html = `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:0;background:#f4ece0;font-family:Arial,Helvetica,sans-serif;color:#1c1214;">
    <div style="max-width:640px;margin:0 auto;padding:24px 16px;">
      <div style="background:#120d0e;border-radius:20px 20px 0 0;padding:28px 28px 24px;border-bottom:4px solid #e9b64d;">
        <p style="margin:0;color:#e9b64d;font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;">Diego Morán · El Bravo de la Salsa</p>
        <h1 style="margin:10px 0 0;color:#f8f1e7;font-size:28px;line-height:1.15;">Nueva solicitud de contratación</h1>
      </div>
      <div style="background:#ffffff;padding:26px 28px;border-radius:0 0 20px 20px;">
        <table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px;">${rowsHtml}</table>
        <h2 style="margin:24px 0 10px;color:#c91426;font-size:13px;text-transform:uppercase;letter-spacing:1.5px;">Mensaje</h2>
        <div style="white-space:pre-wrap;background:#f8f4ee;border-left:4px solid #c91426;padding:14px 16px;border-radius:8px;font-size:15px;line-height:1.6;">${escapeHtml(data.message)}</div>
        <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#6b5e58;">Responde directamente a este correo para contactar a ${escapeHtml(data.name)} (${escapeHtml(data.email)}).</p>
      </div>
      <p style="margin:16px 4px 0;font-size:12px;line-height:1.5;color:#77665f;">Aviso automático enviado desde el formulario de contrataciones del sitio oficial.</p>
    </div>
  </body>
</html>`;

  const text = [
    'NUEVA SOLICITUD DE CONTRATACIÓN',
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    '',
    'Mensaje:',
    data.message,
    '',
    `Responde a este correo para contactar a ${data.name} (${data.email}).`,
  ].join('\n');

  return { subject, html, text };
}

function buildCustomerEmail(data: LeadData) {
  const firstName = data.name.split(/\s+/)[0] || data.name;
  const eventLabel = EVENT_LABELS[data.eventType] ?? data.eventType;
  const dateLabel = formatEventDate(data.eventDate, data.locale);

  if (data.locale === 'es') {
    const subject = 'Recibimos tu solicitud para contratar a Diego Morán';
    const html = `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:0;background:#f4ece0;font-family:Arial,Helvetica,sans-serif;color:#1c1214;">
    <div style="max-width:640px;margin:0 auto;padding:24px 16px;">
      <div style="background:#120d0e;border-radius:20px 20px 0 0;padding:28px 28px 24px;border-bottom:4px solid #e9b64d;">
        <p style="margin:0;color:#e9b64d;font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;">Diego Morán · El Bravo de la Salsa Colombiana</p>
        <h1 style="margin:10px 0 0;color:#f8f1e7;font-size:28px;line-height:1.15;">¡Gracias, ${escapeHtml(firstName)}!</h1>
      </div>
      <div style="background:#ffffff;padding:26px 28px;border-radius:0 0 20px 20px;">
        <p style="margin:0 0 16px;font-size:16px;line-height:1.65;">Recibimos tu solicitud de contratación. Nuestro equipo la revisará y se pondrá en contacto contigo por correo electrónico o teléfono.</p>
        <div style="background:#f8f4ee;border-left:4px solid #e9b64d;padding:14px 16px;border-radius:8px;font-size:14px;line-height:1.7;">
          <strong>Resumen de tu solicitud</strong><br />
          Tipo de evento: ${escapeHtml(eventLabel)}<br />
          Fecha: ${escapeHtml(dateLabel)}<br />
          Ciudad y país: ${escapeHtml(data.city)}, ${escapeHtml(data.country)}
        </div>
        <p style="margin:18px 0 0;font-size:13px;line-height:1.65;color:#6b5e58;">Este mensaje confirma la recepción de tu solicitud, no una reserva confirmada. Si necesitas agregar información, responde a este correo.</p>
      </div>
      <p style="margin:16px 4px 0;font-size:12px;line-height:1.5;color:#77665f;">Diego Morán · El Bravo de la Salsa Colombiana</p>
    </div>
  </body>
</html>`;

    const text = [
      `¡Gracias, ${firstName}!`,
      '',
      'Recibimos tu solicitud de contratación. Nuestro equipo la revisará y se pondrá en contacto contigo por correo electrónico o teléfono.',
      '',
      'Resumen de tu solicitud',
      `Tipo de evento: ${eventLabel}`,
      `Fecha: ${dateLabel}`,
      `Ciudad y país: ${data.city}, ${data.country}`,
      '',
      'Este mensaje confirma la recepción de tu solicitud, no una reserva confirmada.',
    ].join('\n');

    return { subject, html, text };
  }

  const subject = 'We received your request to book Diego Morán';
  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f4ece0;font-family:Arial,Helvetica,sans-serif;color:#1c1214;">
    <div style="max-width:640px;margin:0 auto;padding:24px 16px;">
      <div style="background:#120d0e;border-radius:20px 20px 0 0;padding:28px 28px 24px;border-bottom:4px solid #e9b64d;">
        <p style="margin:0;color:#e9b64d;font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;">Diego Morán · El Bravo de la Salsa Colombiana</p>
        <h1 style="margin:10px 0 0;color:#f8f1e7;font-size:28px;line-height:1.15;">Thank you, ${escapeHtml(firstName)}!</h1>
      </div>
      <div style="background:#ffffff;padding:26px 28px;border-radius:0 0 20px 20px;">
        <p style="margin:0 0 16px;font-size:16px;line-height:1.65;">We have received your booking request. Our team will review it and contact you by email or phone.</p>
        <div style="background:#f8f4ee;border-left:4px solid #e9b64d;padding:14px 16px;border-radius:8px;font-size:14px;line-height:1.7;">
          <strong>Your request summary</strong><br />
          Event type: ${escapeHtml(eventLabel)}<br />
          Date: ${escapeHtml(dateLabel)}<br />
          City and country: ${escapeHtml(data.city)}, ${escapeHtml(data.country)}
        </div>
        <p style="margin:18px 0 0;font-size:13px;line-height:1.65;color:#6b5e58;">This message confirms that we received your request, not a confirmed booking. If you need to add information, simply reply to this email.</p>
      </div>
      <p style="margin:16px 4px 0;font-size:12px;line-height:1.5;color:#77665f;">Diego Morán · El Bravo de la Salsa Colombiana</p>
    </div>
  </body>
</html>`;

  const text = [
    `Thank you, ${firstName}!`,
    '',
    'We have received your booking request. Our team will review it and contact you by email or phone.',
    '',
    'Your request summary',
    `Event type: ${eventLabel}`,
    `Date: ${dateLabel}`,
    `City and country: ${data.city}, ${data.country}`,
    '',
    'This message confirms that we received your request, not a confirmed booking.',
  ].join('\n');

  return { subject, html, text };
}

export type SendBookingResult = {
  ok: boolean;
  error?: 'email_unavailable' | 'server_error';
};

/**
 * Envía la solicitud al equipo de contrataciones y una confirmación al cliente.
 * Sin credenciales de Resend: en desarrollo simula el envío; en producción
 * devuelve email_unavailable para que la interfaz ofrezca canales alternativos.
 */
export async function sendBookingEmails(data: LeadData): Promise<SendBookingResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  const recipients = parseRecipients(process.env.BOOKING_TO_EMAIL);

  if (!apiKey || !from || recipients.length === 0) {
    if (process.env.NODE_ENV !== 'production') {
      console.info(
        `[mail:dev] Envío simulado para ${singleLine(data.name)} (${data.email}) — evento: ${data.eventType}. Configura RESEND_API_KEY, RESEND_FROM_EMAIL y BOOKING_TO_EMAIL para enviar correos reales.`,
      );
      return { ok: true };
    }

    return { ok: false, error: 'email_unavailable' };
  }

  const resend = new Resend(apiKey);
  const teamEmail = buildTeamEmail(data);
  const customerEmail = buildCustomerEmail(data);

  try {
    const teamResult = await resend.emails.send({
      from,
      to: recipients,
      replyTo: data.email,
      subject: teamEmail.subject,
      html: teamEmail.html,
      text: teamEmail.text,
    });

    if (teamResult.error) {
      console.error('[mail] Error enviando solicitud al equipo:', teamResult.error.message);
      return { ok: false, error: 'server_error' };
    }

    const customerResult = await resend.emails.send({
      from,
      to: [data.email],
      subject: customerEmail.subject,
      html: customerEmail.html,
      text: customerEmail.text,
    });

    if (customerResult.error) {
      // El equipo ya quedó notificado; se registra el fallo sin duplicar el aviso.
      console.error('[mail] Error enviando confirmación al cliente:', customerResult.error.message);
    }

    return { ok: true };
  } catch (error) {
    console.error('[mail] Error inesperado enviando correos:', error);
    return { ok: false, error: 'server_error' };
  }
}
