import { createHash, timingSafeEqual } from 'node:crypto';

export type WompiEnv = 'test' | 'prod';

export type WompiConfig = {
  publicKey: string;
  privateKey: string;
  integritySecret: string;
  eventsSecret: string | null;
  env: WompiEnv;
  /** Base de la API de consulta (sandbox o producción, según el tipo de llaves). */
  apiBase: string;
  checkoutUrl: string;
};

const CHECKOUT_URL = 'https://checkout.wompi.co/p/';
const SANDBOX_API = 'https://sandbox.wompi.co/v1';
const PRODUCTION_API = 'https://production.wompi.co/v1';

/**
 * Lee la configuración de Wompi desde variables de entorno.
 * Devuelve null si faltan llaves o si las llaves públicas y privadas no
 * pertenecen al mismo entorno (pruebas vs. producción). En ese caso el sitio
 * activa el modo de demostración en lugar de fallar.
 */
export function getWompiConfig(): WompiConfig | null {
  const publicKey = process.env.WOMPI_PUBLIC_KEY?.trim();
  const privateKey = process.env.WOMPI_PRIVATE_KEY?.trim();
  const integritySecret = process.env.WOMPI_INTEGRITY_SECRET?.trim();
  const eventsSecret = process.env.WOMPI_EVENTS_SECRET?.trim() || null;

  if (!publicKey || !privateKey || !integritySecret) return null;

  const publicEnv: WompiEnv | null = publicKey.startsWith('pub_test_')
    ? 'test'
    : publicKey.startsWith('pub_prod_')
      ? 'prod'
      : null;
  const privateEnv: WompiEnv | null = privateKey.startsWith('prv_test_')
    ? 'test'
    : privateKey.startsWith('prv_prod_')
      ? 'prod'
      : null;

  if (!publicEnv || !privateEnv || publicEnv !== privateEnv) {
    console.error(
      '[wompi] Las llaves configuradas no son válidas o mezclan entornos de pruebas y producción.',
    );
    return null;
  }

  return {
    publicKey,
    privateKey,
    integritySecret,
    eventsSecret,
    env: publicEnv,
    apiBase: publicEnv === 'prod' ? PRODUCTION_API : SANDBOX_API,
    checkoutUrl: CHECKOUT_URL,
  };
}

export function isWompiConfigured(): boolean {
  return getWompiConfig() !== null;
}

type IntegrityInput = {
  reference: string;
  amountInCents: number;
  currency: string;
  integritySecret: string;
};

/** Firma de integridad del Web Checkout: SHA256(referencia + monto en centavos + moneda + secreto). */
export function wompiIntegritySignature({
  reference,
  amountInCents,
  currency,
  integritySecret,
}: IntegrityInput): string {
  return createHash('sha256')
    .update(`${reference}${amountInCents}${currency}${integritySecret}`)
    .digest('hex');
}

type CheckoutUrlInput = {
  reference: string;
  amountInCents: number;
  currency: 'COP';
  redirectUrl: string;
  customerEmail: string;
  customerFullName: string;
};

/** Construye la URL del Web Checkout de Wompi con la firma de integridad. */
export function buildWompiCheckoutUrl(config: WompiConfig, input: CheckoutUrlInput): string {
  const signature = wompiIntegritySignature({
    reference: input.reference,
    amountInCents: input.amountInCents,
    currency: input.currency,
    integritySecret: config.integritySecret,
  });

  const params = new URLSearchParams({
    'public-key': config.publicKey,
    currency: input.currency,
    'amount-in-cents': String(input.amountInCents),
    reference: input.reference,
    'signature:integrity': signature,
    'redirect-url': input.redirectUrl,
    'customer-data:email': input.customerEmail,
    'customer-data:full-name': input.customerFullName,
  });

  return `${config.checkoutUrl}?${params.toString()}`;
}

export type WompiTransaction = {
  id: string;
  status: string;
  reference: string;
  amount_in_cents: number;
  currency: string;
  customer_email?: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseTransaction(value: unknown): WompiTransaction | null {
  if (!isRecord(value)) return null;

  const { id, status, reference, amount_in_cents: amountInCents, currency } = value;
  if (
    typeof id !== 'string' ||
    typeof status !== 'string' ||
    typeof reference !== 'string' ||
    typeof amountInCents !== 'number' ||
    typeof currency !== 'string'
  ) {
    return null;
  }

  return {
    id,
    status,
    reference,
    amount_in_cents: amountInCents,
    currency,
    customer_email: typeof value.customer_email === 'string' ? value.customer_email : null,
  };
}

/**
 * Consulta una transacción directamente en la API de Wompi usando la llave privada.
 * El estado que devuelve esta consulta es la fuente de verdad, no el cuerpo del webhook.
 */
export async function fetchWompiTransaction(
  config: WompiConfig,
  transactionId: string,
): Promise<{ ok: true; transaction: WompiTransaction } | { ok: false }> {
  if (!/^[A-Za-z0-9_-]{4,80}$/.test(transactionId)) return { ok: false };

  try {
    const response = await fetch(
      `${config.apiBase}/transactions/${encodeURIComponent(transactionId)}`,
      {
        headers: {
          Authorization: `Bearer ${config.privateKey}`,
          Accept: 'application/json',
        },
        cache: 'no-store',
        signal: AbortSignal.timeout(10_000),
      },
    );

    if (!response.ok) {
      console.error(`[wompi] Consulta de transacción falló con estado HTTP ${response.status}.`);
      return { ok: false };
    }

    const body: unknown = await response.json();
    const transaction = isRecord(body) ? parseTransaction(body.data) : null;

    if (!transaction) {
      console.error('[wompi] Respuesta de transacción con formato inesperado.');
      return { ok: false };
    }

    return { ok: true, transaction };
  } catch (error) {
    console.error('[wompi] Error de red consultando la transacción:', error);
    return { ok: false };
  }
}

type SignatureProperty = string;

function resolveProperty(data: Record<string, unknown>, path: SignatureProperty): string | null {
  const segments = path.split('.');
  let current: unknown = data;

  for (const segment of segments) {
    if (!isRecord(current) || !(segment in current)) return null;
    current = current[segment];
  }

  if (typeof current === 'string' || typeof current === 'number' || typeof current === 'boolean') {
    return String(current);
  }

  return null;
}

/**
 * Verifica el checksum de un evento de Wompi:
 * SHA256(concatenación de las propiedades listadas en signature.properties + timestamp + secreto de eventos).
 */
export function verifyWompiEventSignature(event: unknown, eventsSecret: string): boolean {
  if (!isRecord(event)) return false;

  const signature = event.signature;
  const data = event.data;
  if (!isRecord(signature) || !isRecord(data)) return false;

  const properties = signature.properties;
  const checksum = signature.checksum;
  if (!Array.isArray(properties) || properties.length === 0) return false;
  if (typeof checksum !== 'string' || !/^[a-f0-9]{64}$/i.test(checksum)) return false;

  const values: string[] = [];

  for (const property of properties) {
    if (typeof property !== 'string') return false;

    let value = resolveProperty(data, property);

    // Algunos eventos envían la transacción directamente en `data` y no dentro de `data.transaction`.
    if (value === null && property.startsWith('transaction.')) {
      value = resolveProperty(data, property.slice('transaction.'.length));
    }

    if (value === null) return false;
    values.push(value);
  }

  const rawTimestamp = event.timestamp ?? event.sent_at;
  if (typeof rawTimestamp !== 'string' && typeof rawTimestamp !== 'number') return false;

  const computed = createHash('sha256')
    .update(`${values.join('')}${rawTimestamp}${eventsSecret}`)
    .digest();
  const received = Buffer.from(checksum, 'hex');

  return computed.length === received.length && timingSafeEqual(computed, received);
}

export type WompiEventSummary = {
  event: string | null;
  transactionId: string | null;
  reference: string | null;
  status: string | null;
};

/** Extrae los datos básicos de un evento ya verificado. */
export function summarizeWompiEvent(event: unknown): WompiEventSummary {
  if (!isRecord(event)) {
    return { event: null, transactionId: null, reference: null, status: null };
  }

  const data = isRecord(event.data) ? event.data : null;
  const nested = data && isRecord(data.transaction) ? data.transaction : null;
  const transaction = nested ?? data;

  return {
    event: typeof event.event === 'string' ? event.event : null,
    transactionId: typeof transaction?.id === 'string' ? transaction.id : null,
    reference: typeof transaction?.reference === 'string' ? transaction.reference : null,
    status: typeof transaction?.status === 'string' ? transaction.status : null,
  };
}
