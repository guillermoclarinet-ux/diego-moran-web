import { z } from 'zod';

export const EVENT_TYPE_VALUES = [
  'wedding',
  'corporate',
  'concert',
  'birthday',
  'private',
  'other',
] as const;

export const BUDGET_VALUES = [
  'undecided',
  'under10',
  '10to25',
  '25to50',
  'over50',
  'other',
] as const;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Fecha actual (YYYY-MM-DD) en la zona horaria de Colombia. */
export function getTodayInBogota(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const year = parts.find((part) => part.type === 'year')?.value ?? '2026';
  const month = parts.find((part) => part.type === 'month')?.value ?? '01';
  const day = parts.find((part) => part.type === 'day')?.value ?? '01';

  return `${year}-${month}-${day}`;
}

function getMaxEventDate(now = new Date()): string {
  const [year, month, day] = getTodayInBogota(now).split('-').map(Number);
  const max = new Date(Date.UTC(year + 3, month - 1, day));
  return `${max.getUTCFullYear()}-${pad(max.getUTCMonth() + 1)}-${pad(max.getUTCDate())}`;
}

/** Valida que la fecha exista, no sea pasada y esté dentro de los próximos 3 años. */
export function isValidEventDate(value: string, now = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return false;
  }

  return value >= getTodayInBogota(now) && value <= getMaxEventDate(now);
}

const phoneSchema = z
  .string()
  .trim()
  .min(7, 'phone')
  .max(25, 'phone')
  .regex(/^\+?[0-9\s().-]+$/, 'phone')
  .refine((value) => {
    const digits = value.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  }, 'phone');

const optionalEnum = <T extends readonly [string, ...string[]]>(values: T) =>
  z
    .union([z.enum(values, { error: 'budget' }), z.literal('')])
    .optional()
    .default('');

/** Campos que valida el formulario público (sin token ni honeypot). */
export const leadFieldsSchema = z.object({
  name: z.string().trim().min(2, 'name').max(100, 'name'),
  company: z.string().trim().max(120, 'company').optional().default(''),
  phone: phoneSchema,
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(160, 'email')
    .regex(EMAIL_PATTERN, 'email'),
  eventType: z.enum(EVENT_TYPE_VALUES, { error: 'eventType' }),
  eventDate: z
    .string()
    .trim()
    .refine((value) => isValidEventDate(value), 'eventDate'),
  city: z.string().trim().min(2, 'city').max(100, 'city'),
  country: z.string().trim().min(2, 'country').max(80, 'country'),
  budget: optionalEnum(BUDGET_VALUES),
  message: z.string().trim().min(10, 'message').max(2000, 'message'),
  privacy: z.literal(true, { error: 'privacy' }),
});

/** Esquema completo que valida el servidor antes de enviar correos. */
export const leadFormSchema = leadFieldsSchema.extend({
  locale: z.enum(['es', 'en']).default('es'),
  token: z.string().min(10, 'token').max(500, 'token'),
  // Campo trampa: las personas no lo ven; si viene diligenciado se descarta el envío.
  website: z.string().optional().default(''),
});

export type LeadFields = z.input<typeof leadFieldsSchema>;
export type LeadData = z.output<typeof leadFormSchema>;

/** Convierte los errores de Zod en { campo: códigoTraducible }. */
export function collectFieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};

  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'generic');
    if (!fields[key]) fields[key] = issue.message;
  }

  return fields;
}
