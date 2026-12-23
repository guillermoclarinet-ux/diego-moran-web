import { NextResponse, type NextRequest } from 'next/server';
import { verifyFormToken } from '@/lib/form-token';
import { sendBookingEmails } from '@/lib/mail';
import { rateLimit } from '@/lib/rate-limit';
import { getClientIp, isSameOrigin } from '@/lib/request';
import { collectFieldErrors, leadFormSchema } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

function errorResponse(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status, headers: NO_STORE });
}

/**
 * Recibe solicitudes de contratación:
 * 1. Mismo origen y tamaño limitado.
 * 2. Límite de intentos por IP.
 * 3. Validación completa en servidor con Zod.
 * 4. Honeypot + token firmado con tiempo mínimo de llenado.
 * 5. Envío de correos con Resend (equipo + confirmación al cliente).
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
  const limit = rateLimit(`leads:${ip}`, { limit: 5, windowMs: 10 * 60 * 1000 });

  if (!limit.allowed) {
    const response = errorResponse('rate_limited', 429);
    response.headers.set('Retry-After', String(limit.retryAfterSeconds));
    return response;
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return errorResponse('invalid_json', 400);
  }

  const parsed = leadFormSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'validation', fields: collectFieldErrors(parsed.error) },
      { status: 422, headers: NO_STORE },
    );
  }

  const data = parsed.data;

  // Honeypot: un bot diligencia el campo oculto. Respondemos "ok" sin enviar nada.
  if (data.website.trim() !== '') {
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  }

  const tokenCheck = verifyFormToken(data.token);

  if (!tokenCheck.ok) {
    if (tokenCheck.reason === 'not_configured') {
      console.error('[leads] FORM_TOKEN_SECRET no está configurado.');
      return errorResponse('server_error', 503);
    }

    const error =
      tokenCheck.reason === 'too_fast' || tokenCheck.reason === 'expired'
        ? 'token_expired'
        : 'token_invalid';

    return errorResponse(error, 400);
  }

  const result = await sendBookingEmails(data);

  if (!result.ok) {
    return errorResponse(
      result.error ?? 'server_error',
      result.error === 'email_unavailable' ? 503 : 502,
    );
  }

  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
