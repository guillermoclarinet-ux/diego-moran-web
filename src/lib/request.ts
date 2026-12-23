import type { NextRequest } from 'next/server';

/** Obtiene una IP aproximada del cliente a partir de las cabeceras del proxy. */
export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }

  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

/**
 * Comprueba que la petición provenga del mismo origen cuando el navegador
 * envía la cabecera Origin. Ayuda a reducir envíos automatizados desde otros sitios.
 */
export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;

  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!host) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
