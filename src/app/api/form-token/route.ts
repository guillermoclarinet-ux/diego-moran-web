import { NextResponse } from 'next/server';
import { createFormToken } from '@/lib/form-token';

export const dynamic = 'force-dynamic';

/** Emite un token firmado con la hora de apertura del formulario (antispam). */
export async function GET() {
  try {
    const token = createFormToken();
    return NextResponse.json(
      { token },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } },
    );
  } catch {
    return NextResponse.json(
      { error: 'server_error' },
      { status: 503, headers: { 'Cache-Control': 'no-store, max-age=0' } },
    );
  }
}
