type RateLimitOptions = {
  limit: number;
  windowMs: number;
};

type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

type RateLimitGlobal = typeof globalThis & {
  __dmRateLimitStore?: Map<string, number[]>;
};

const globalStore = globalThis as RateLimitGlobal;
const store = (globalStore.__dmRateLimitStore ??= new Map<string, number[]>());

/**
 * Límite de peticiones en memoria por clave (por ejemplo IP + ruta).
 * NOTA: en un despliegue serverless con varias instancias es una primera barrera;
 * para protección distribuida puede complementarse con un WAF o un almacén externo.
 */
export function rateLimit(
  key: string,
  { limit, windowMs }: RateLimitOptions,
  now = Date.now(),
): RateLimitResult {
  const windowStart = now - windowMs;
  const previous = store.get(key) ?? [];
  const recent = previous.filter((timestamp) => timestamp > windowStart);

  if (recent.length >= limit) {
    const oldest = recent[0] ?? now;
    const retryAfterMs = Math.max(1000, oldest + windowMs - now);
    store.set(key, recent);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  recent.push(now);
  store.set(key, recent);

  // Limpieza oportunista para evitar crecimiento indefinido del mapa.
  if (store.size > 2000) {
    for (const [storedKey, timestamps] of store) {
      const alive = timestamps.filter((timestamp) => timestamp > windowStart);
      if (alive.length === 0) store.delete(storedKey);
      else store.set(storedKey, alive);
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - recent.length),
    retryAfterSeconds: 0,
  };
}
