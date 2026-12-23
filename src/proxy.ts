import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

/**
 * - next-intl resuelve el idioma: español sin prefijo, inglés en /en.
 * - Si la persona eligió inglés previamente (cookie dm-locale), cualquier ruta
 *   sin prefijo se redirige a su versión /en para recordar la elección.
 * - El español es el idioma predeterminado cuando no hay cookie.
 */
export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const savedLocale = request.cookies.get('dm-locale')?.value;

  const hasLocalePrefix = routing.locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );

  if (!hasLocalePrefix && savedLocale === 'en') {
    const url = request.nextUrl.clone();
    url.pathname = pathname === '/' ? '/en' : `/en${pathname}`;
    return NextResponse.redirect(url);
  }

  return intlMiddleware(request);
}

export const config = {
  // Excluye API, archivos estáticos y rutas internas de Next.js.
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
