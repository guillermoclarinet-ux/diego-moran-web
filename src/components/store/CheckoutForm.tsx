'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState, type FormEvent } from 'react';
import {
  LuArrowRight,
  LuCircleAlert,
  LuInfo,
  LuLoaderCircle,
  LuLock,
  LuShieldCheck,
  LuShoppingBag,
} from 'react-icons/lu';
import { Link } from '@/i18n/navigation';
import { useCart } from '@/lib/cart-store';
import { cn } from '@/lib/cn';
import { formatCop, priceCart } from '@/lib/pricing';
import { checkoutCustomerSchema } from '@/lib/store-validation';
import { pickLocalized, type AppLocale } from '@/types/content';

type CheckoutFormProps = {
  /** null = Wompi no configurado (modo demostración); 'test' | 'prod' = entorno de llaves. */
  wompiEnv: 'test' | 'prod' | null;
};

type FormState = {
  name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  address: string;
  consent: boolean;
};

const INITIAL_FORM: FormState = {
  name: '',
  email: '',
  phone: '',
  city: '',
  country: 'Colombia',
  address: '',
  consent: false,
};

const FIELD_IDS: Record<string, string> = {
  name: 'checkout-name',
  email: 'checkout-email',
  phone: 'checkout-phone',
  city: 'checkout-city',
  country: 'checkout-country',
  address: 'checkout-address',
  consent: 'checkout-consent',
};

const VALIDATION_CODES = new Set(['name', 'email', 'phone', 'city', 'country', 'address', 'consent']);

const SERVER_ERROR_CODES = new Set([
  'invalid_input',
  'empty_cart',
  'product_unavailable',
  'invalid_quantity',
  'rate_limited',
  'configuration_error',
  'server_error',
]);

/** Formulario de checkout: valida en cliente, crea el pedido en servidor y redirige al pago. */
export function CheckoutForm({ wompiEnv }: CheckoutFormProps) {
  const t = useTranslations('checkout');
  const tCart = useTranslations('cart');
  const tCommon = useTranslations('common');
  const tProduct = useTranslations('product');
  const locale = useLocale() as AppLocale;
  const cart = useCart();

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const priced = useMemo(
    () => (cart.ready ? priceCart(cart.items) : null),
    [cart.items, cart.ready],
  );

  if (!cart.ready) {
    return (
      <div className="card grid min-h-72 place-items-center p-10 text-center" aria-busy="true">
        <p className="text-sm text-sand">{tCommon('loading')}</p>
      </div>
    );
  }

  if (!priced || !priced.ok) {
    return (
      <div className="card mx-auto max-w-xl px-6 py-12 text-center sm:px-10">
        <span className="mx-auto grid h-18 w-18 place-items-center rounded-full border border-gold/30 bg-gold/10 p-4 text-gold">
          <LuShoppingBag aria-hidden="true" className="h-8 w-8" />
        </span>
        <h2 className="mt-5 font-display text-4xl leading-none tracking-[0.03em] text-cream">
          {t('emptyCart')}
        </h2>
        <Link href="/tienda" className="btn-gold mt-7">
          {t('emptyCta')}
          <LuArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const { order } = priced;
  const physical = order.physical;
  // Para pedidos solo digitales no se piden datos de envío; se envía un marcador válido.
  const digitalMarker = locale === 'es' ? 'No aplica' : 'Not applicable';

  function validationText(code: string): string {
    return VALIDATION_CODES.has(code) ? t(`validation.${code}`) : t('validation.name');
  }

  function serverErrorText(code: string): string {
    return SERVER_ERROR_CODES.has(code) ? t(`errors.${code}`) : t('errors.server_error');
  }

  function updateField(field: keyof FormState, value: string | boolean) {
    setForm((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) {
      setErrors((previous) => {
        const next = { ...previous };
        delete next[field];
        return next;
      });
    }
    if (serverError) setServerError(null);
  }

  function focusFirstError(fieldErrors: Record<string, string>) {
    const firstField = Object.keys(fieldErrors)[0];
    if (!firstField) return;
    const elementId = FIELD_IDS[firstField];
    if (!elementId) return;
    requestAnimationFrame(() => {
      document.getElementById(elementId)?.focus();
    });
  }

  function renderFieldError(field: string) {
    const code = errors[field];
    if (!code) return null;
    const id = FIELD_IDS[field];

    return (
      <p id={`${id}-error`} className="field-error">
        <LuCircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{validationText(code)}</span>
      </p>
    );
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const customerPayload = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      city: physical ? form.city : digitalMarker,
      country: physical ? form.country : digitalMarker,
      address: physical ? form.address : '',
    };

    const validation = checkoutCustomerSchema.safeParse(customerPayload);
    const fieldErrors: Record<string, string> = {};

    if (!validation.success) {
      for (const issue of validation.error.issues) {
        const key = String(issue.path[0] ?? 'generic');
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
    }

    if (physical && !fieldErrors.address && form.address.trim().length < 5) {
      fieldErrors.address = 'address';
    }
    if (!form.consent) {
      fieldErrors.consent = 'consent';
    }

    if (Object.keys(fieldErrors).length > 0 || !validation.success) {
      setErrors(fieldErrors);
      setServerError(null);
      focusFirstError(fieldErrors);
      return;
    }

    setErrors({});
    setServerError(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale,
          items: cart.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
          customer: validation.data,
          consent: true,
        }),
      });

      let body: {
        ok?: boolean;
        error?: string;
        redirectUrl?: string;
        fields?: Record<string, string>;
      } = {};

      try {
        body = (await response.json()) as typeof body;
      } catch {
        body = {};
      }

      if (response.ok && body.ok && typeof body.redirectUrl === 'string') {
        // Se mantiene el estado "procesando" mientras el navegador sale hacia Wompi o la demo.
        window.location.assign(body.redirectUrl);
        return;
      }

      if (body.error === 'invalid_input' && body.fields && Object.keys(body.fields).length > 0) {
        setErrors(body.fields);
        focusFirstError(body.fields);
        setSubmitting(false);
        return;
      }

      setServerError(body.error && SERVER_ERROR_CODES.has(body.error) ? body.error : 'server_error');
      setSubmitting(false);
      requestAnimationFrame(() => {
        document.getElementById('checkout-error')?.scrollIntoView({ block: 'center' });
      });
    } catch {
      setServerError('server_error');
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.12fr_0.88fr] lg:items-start">
      <form onSubmit={submitForm} noValidate aria-busy={submitting} className="card p-6 sm:p-8">
        {serverError ? (
          <div
            id="checkout-error"
            role="alert"
            className="mb-7 flex items-start gap-3 rounded-2xl border border-[#ff8b95]/40 bg-[#ff8b95]/10 p-4 text-sm"
          >
            <LuCircleAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#ffb3ba]" />
            <p className="leading-relaxed text-sand">{serverErrorText(serverError)}</p>
          </div>
        ) : null}

        <fieldset disabled={submitting} className="m-0 min-w-0 space-y-9 border-0 p-0 disabled:opacity-70">
          <section>
            <h2 className="flex items-center gap-3 font-display text-3xl leading-none tracking-[0.03em] text-cream">
              <span
                aria-hidden="true"
                className="font-display text-xl leading-none text-gold"
              >
                01
              </span>
              {t('contactTitle')}
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="checkout-name" className="field-label">
                  {t('name')} *
                </label>
                <input
                  id="checkout-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(event) => updateField('name', event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'checkout-name-error' : undefined}
                  className="field"
                />
                {renderFieldError('name')}
              </div>

              <div>
                <label htmlFor="checkout-email" className="field-label">
                  {t('email')} *
                </label>
                <input
                  id="checkout-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  maxLength={160}
                  value={form.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'checkout-email-error' : undefined}
                  className="field"
                />
                {renderFieldError('email')}
              </div>

              <div>
                <label htmlFor="checkout-phone" className="field-label">
                  {t('phone')} *
                </label>
                <input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  maxLength={25}
                  value={form.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'checkout-phone-error' : undefined}
                  className="field"
                />
                {renderFieldError('phone')}
              </div>
            </div>
          </section>

          {physical ? (
            <section>
              <h2 className="flex items-center gap-3 font-display text-3xl leading-none tracking-[0.03em] text-cream">
                <span aria-hidden="true" className="font-display text-xl leading-none text-gold">
                  02
                </span>
                {t('shippingTitle')}
              </h2>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="checkout-address" className="field-label">
                    {t('address')} *
                  </label>
                  <textarea
                    id="checkout-address"
                    name="address"
                    rows={3}
                    autoComplete="street-address"
                    required
                    maxLength={240}
                    placeholder={t('addressPlaceholder')}
                    value={form.address}
                    onChange={(event) => updateField('address', event.target.value)}
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={errors.address ? 'checkout-address-error' : undefined}
                    className="field resize-y"
                  />
                  {renderFieldError('address')}
                </div>

                <div>
                  <label htmlFor="checkout-city" className="field-label">
                    {t('city')} *
                  </label>
                  <input
                    id="checkout-city"
                    name="city"
                    type="text"
                    autoComplete="address-level2"
                    required
                    maxLength={100}
                    value={form.city}
                    onChange={(event) => updateField('city', event.target.value)}
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? 'checkout-city-error' : undefined}
                    className="field"
                  />
                  {renderFieldError('city')}
                </div>

                <div>
                  <label htmlFor="checkout-country" className="field-label">
                    {t('country')} *
                  </label>
                  <input
                    id="checkout-country"
                    name="country"
                    type="text"
                    autoComplete="country-name"
                    required
                    maxLength={80}
                    value={form.country}
                    onChange={(event) => updateField('country', event.target.value)}
                    aria-invalid={Boolean(errors.country)}
                    aria-describedby={errors.country ? 'checkout-country-error' : undefined}
                    className="field"
                  />
                  {renderFieldError('country')}
                </div>
              </div>
            </section>
          ) : (
            <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <LuInfo aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <div>
                <p className="text-sm font-bold text-cream">{tProduct('shippingTitle')}</p>
                <p className="mt-1 text-sm leading-relaxed text-sand">
                  {tProduct('shippingDigital')}
                </p>
              </div>
            </div>
          )}

          <div>
            <div className="flex items-start gap-3">
              <input
                id="checkout-consent"
                name="consent"
                type="checkbox"
                required
                checked={form.consent}
                onChange={(event) => updateField('consent', event.target.checked)}
                aria-invalid={Boolean(errors.consent)}
                aria-describedby={errors.consent ? 'checkout-consent-error' : undefined}
                className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-white/30 bg-ink accent-[#e9b64d]"
              />
              <label htmlFor="checkout-consent" className="cursor-pointer text-sm leading-relaxed text-sand">
                {t('consent')}{' '}
                <Link
                  href="/privacidad"
                  className="font-bold text-gold underline decoration-gold/35 underline-offset-4 transition hover:text-gold-soft"
                >
                  {t('privacyLink')}
                </Link>
                .
              </label>
            </div>
            {renderFieldError('consent')}
          </div>

          <div>
            <button
              type="submit"
              disabled={submitting}
              className={cn('btn-gold w-full sm:min-w-72')}
            >
              {submitting ? (
                <>
                  <LuLoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                  {t('processing')}
                </>
              ) : (
                <>
                  <LuLock aria-hidden="true" className="h-4 w-4" />
                  {t('submit')}
                </>
              )}
            </button>
            <p className="mt-3 text-xs leading-relaxed text-sand/70">{t('redirectNote')}</p>
          </div>
        </fieldset>
      </form>

      <aside className="card p-6 sm:p-7 lg:sticky lg:top-28">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-3xl leading-none tracking-[0.03em] text-cream sm:text-4xl">
            {t('orderTitle')}
          </h2>
          <Link href="/tienda/carrito" className="text-link shrink-0 text-xs">
            {t('editCart')}
          </Link>
        </div>

        <ul className="mt-5 divide-y divide-white/10">
          {order.lines.map((line) => {
            const name = pickLocalized(line.product.name, locale);
            return (
              <li key={line.product.id} className="flex items-start justify-between gap-4 py-3 first:pt-0">
                <div className="min-w-0">
                  <p className="text-sm leading-snug font-bold text-cream">{name}</p>
                  <p className="mt-1 text-xs text-sand/70">
                    {line.quantity} × {formatCop(line.unitPriceCop, locale)}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-bold text-cream">
                  {formatCop(line.lineTotalCop, locale)}
                </p>
              </li>
            );
          })}
        </ul>

        <dl className="mt-3 space-y-3 border-t border-white/10 pt-4 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-sand">{t('subtotal')}</dt>
            <dd className="font-bold text-cream">{formatCop(order.subtotalCop, locale)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-sand">{t('shipping')}</dt>
            <dd className="font-bold text-cream">
              {order.shippingCop === 0 ? tCart('shippingFree') : formatCop(order.shippingCop, locale)}
            </dd>
          </div>
          <div className="flex items-end justify-between gap-4 border-t border-white/10 pt-4">
            <dt className="text-base font-extrabold text-cream">{t('total')}</dt>
            <dd className="font-display text-[2.2rem] leading-none tracking-[0.03em] text-gold">
              {formatCop(order.totalCop, locale)}
            </dd>
          </div>
        </dl>

        {wompiEnv === null ? (
          <div className="mt-6 rounded-2xl border border-gold/25 bg-gold/[0.07] p-4">
            <p className="flex items-center gap-2 text-sm font-extrabold text-gold-soft">
              <LuInfo aria-hidden="true" className="h-4 w-4 shrink-0" />
              {t('demoModeTitle')}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-sand">{t('demoModeText')}</p>
          </div>
        ) : (
          <div className="mt-6 space-y-2 border-t border-white/10 pt-5 text-xs text-sand/80">
            <p className="flex items-center gap-2 font-semibold text-cream">
              <LuShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-gold" />
              {t('secure')}
            </p>
            {wompiEnv === 'test' ? (
              <p className="pl-6 text-gold-soft">{t('wompiTest')}</p>
            ) : null}
          </div>
        )}
      </aside>
    </div>
  );
}
