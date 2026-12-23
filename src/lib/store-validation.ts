import { z } from 'zod';
import { MAX_QTY_PER_PRODUCT } from '@/data/products';
import { EMAIL_PATTERN } from './validation';

const checkoutPhoneSchema = z
  .string()
  .trim()
  .min(7, 'phone')
  .max(25, 'phone')
  .regex(/^\+?[0-9\s().-]+$/, 'phone')
  .refine((value) => {
    const digits = value.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  }, 'phone');

/** Campos de contacto y envío que valida el formulario de checkout. */
export const checkoutCustomerSchema = z.object({
  name: z.string().trim().min(2, 'name').max(100, 'name'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(160, 'email')
    .regex(EMAIL_PATTERN, 'email'),
  phone: checkoutPhoneSchema,
  city: z.string().trim().min(2, 'city').max(100, 'city'),
  country: z.string().trim().min(2, 'country').max(80, 'country'),
  address: z.string().trim().max(240, 'address').optional().default(''),
});

export const checkoutLineSchema = z.object({
  productId: z.string().trim().min(1).max(80),
  quantity: z.number().int().min(1).max(MAX_QTY_PER_PRODUCT),
});

/** Cuerpo completo que recibe /api/checkout (los precios no se aceptan del cliente). */
export const checkoutSchema = z.object({
  locale: z.enum(['es', 'en']).default('es'),
  items: z.array(checkoutLineSchema).min(1).max(30),
  customer: checkoutCustomerSchema,
  consent: z.literal(true),
});

export type CheckoutInput = z.input<typeof checkoutSchema>;

/** Cuerpo para aprobar o rechazar un pago simulado en modo demostración. */
export const demoCompleteSchema = z.object({
  reference: z.string().trim().regex(/^DM-[A-Z0-9-]{4,40}$/),
  outcome: z.enum(['approved', 'declined']),
});
