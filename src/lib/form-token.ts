import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

/** Tiempo mínimo que una persona tarda en completar el formulario. */
export const FORM_TOKEN_MIN_AGE_MS = 2500;
/** Validez máxima del token de formulario: 12 horas. */
export const FORM_TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

type TokenCheck =
  | { ok: true; issuedAt: number }
  | { ok: false; reason: 'invalid' | 'expired' | 'too_fast' | 'not_configured' };

function getSecret(): string | null {
  const secret = process.env.FORM_TOKEN_SECRET?.trim();
  if (secret && secret.length >= 16) return secret;

  // En desarrollo se permite un secreto local para poder probar el formulario.
  if (process.env.NODE_ENV !== 'production') {
    return 'dev-only-form-token-secret-do-not-use-in-production';
  }

  return null;
}

function sign(value: string, secret: string): string {
  return createHmac('sha256', secret).update(value).digest('hex');
}

/**
 * Crea un token firmado con la marca de tiempo de carga del formulario.
 * Formato: issuedAt.nonce.firma
 */
export function createFormToken(now = Date.now()): string {
  const secret = getSecret();
  if (!secret) {
    throw new Error('FORM_TOKEN_SECRET is not configured');
  }

  const nonce = randomBytes(12).toString('hex');
  const payload = `${now}.${nonce}`;
  return `${payload}.${sign(payload, secret)}`;
}

/** Verifica firma, antigüedad mínima y caducidad del token. */
export function verifyFormToken(token: string, now = Date.now()): TokenCheck {
  const secret = getSecret();
  if (!secret) return { ok: false, reason: 'not_configured' };

  const parts = token.split('.');
  if (parts.length !== 3) return { ok: false, reason: 'invalid' };

  const [issuedRaw, nonce, signature] = parts;
  if (!/^\d{10,16}$/.test(issuedRaw) || !/^[a-f0-9]{24}$/.test(nonce)) {
    return { ok: false, reason: 'invalid' };
  }
  if (!/^[a-f0-9]{64}$/.test(signature)) {
    return { ok: false, reason: 'invalid' };
  }

  const expected = sign(`${issuedRaw}.${nonce}`, secret);
  const receivedBuffer = Buffer.from(signature, 'hex');
  const expectedBuffer = Buffer.from(expected, 'hex');

  if (
    receivedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(receivedBuffer, expectedBuffer)
  ) {
    return { ok: false, reason: 'invalid' };
  }

  const issuedAt = Number(issuedRaw);
  const age = now - issuedAt;

  if (age < FORM_TOKEN_MIN_AGE_MS) return { ok: false, reason: 'too_fast' };
  if (age > FORM_TOKEN_TTL_MS) return { ok: false, reason: 'expired' };

  return { ok: true, issuedAt };
}
