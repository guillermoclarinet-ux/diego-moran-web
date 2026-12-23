import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';

export const runtime = 'nodejs';

const FALLBACK_TITLES: Record<string, string> = {
  es: 'Diego Morán — El Bravo de la Salsa Colombiana',
  en: 'Diego Morán — The Bravo of Colombian Salsa',
};

/** Imagen Open Graph / Twitter generada dinámicamente con la identidad visual. */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const locale = searchParams.get('locale') === 'en' ? 'en' : 'es';
  const title = (searchParams.get('title') || FALLBACK_TITLES[locale]).slice(0, 110);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          overflow: 'hidden',
          backgroundColor: '#080607',
          color: '#f8f1e7',
          fontFamily: 'Arial, Helvetica, sans-serif',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: -180,
            right: -120,
            width: 680,
            height: 680,
            borderRadius: 999,
            background: 'radial-gradient(circle, rgba(201,20,38,0.75) 0%, rgba(201,20,38,0) 68%)',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -260,
            left: -160,
            width: 640,
            height: 640,
            borderRadius: 999,
            background: 'radial-gradient(circle, rgba(233,182,77,0.28) 0%, rgba(233,182,77,0) 68%)',
            display: 'flex',
          }}
        />

        <div
          style={{
            position: 'absolute',
            right: 36,
            bottom: -70,
            fontSize: 430,
            lineHeight: 1,
            fontWeight: 900,
            color: 'rgba(248,241,231,0.07)',
            letterSpacing: -12,
            display: 'flex',
          }}
        >
          DM
        </div>

        <div
          style={{
            position: 'absolute',
            inset: 30,
            borderRadius: 28,
            border: '2px solid rgba(233,182,77,0.42)',
            display: 'flex',
          }}
        />

        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            padding: '66px 74px 58px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: 999,
                background: 'linear-gradient(135deg, #d51b2d 0%, #5a0910 100%)',
                border: '2px solid rgba(233,182,77,0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 34,
                fontWeight: 900,
                color: '#f8f1e7',
              }}
            >
              DM
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div
                style={{
                  fontSize: 21,
                  fontWeight: 800,
                  letterSpacing: 5,
                  color: '#e9b64d',
                  textTransform: 'uppercase',
                }}
              >
                Diego Morán
              </div>
              <div
                style={{
                  marginTop: 4,
                  fontSize: 16,
                  letterSpacing: 3,
                  color: 'rgba(248,241,231,0.7)',
                  textTransform: 'uppercase',
                }}
              >
                {locale === 'es'
                  ? 'El Bravo de la Salsa Colombiana'
                  : 'The Bravo of Colombian Salsa'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 900 }}>
            <div style={{ width: 88, height: 6, borderRadius: 999, background: '#e9b64d', display: 'flex' }} />
            <div
              style={{
                marginTop: 26,
                fontSize: title.length > 58 ? 52 : 66,
                fontWeight: 900,
                lineHeight: 1.04,
                letterSpacing: -1.5,
                display: 'flex',
              }}
            >
              {title}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 2,
              color: 'rgba(248,241,231,0.72)',
              textTransform: 'uppercase',
            }}
          >
            <div style={{ display: 'flex' }}>Salsa · Barranquilla, Colombia</div>
            <div style={{ display: 'flex', color: '#e9b64d' }}>#ElBravoDeLaSalsa</div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
      },
    },
  );
}
