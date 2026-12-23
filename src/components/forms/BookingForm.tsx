'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LuArrowRight, LuCircleAlert, LuCircleCheck, LuLoaderCircle } from 'react-icons/lu';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import {
  BUDGET_VALUES,
  EVENT_TYPE_VALUES,
  collectFieldErrors,
  getTodayInBogota,
  leadFieldsSchema,
} from '@/lib/validation';

type BookingFormProps = {
  locale: 'es' | 'en';
};

type FormState = {
  name: string;
  company: string;
  phone: string;
  email: string;
  eventType: string;
  eventDate: string;
  city: string;
  country: string;
  budget: string;
  message: string;
  privacy: boolean;
  website: string;
};

const INITIAL_FORM: FormState = {
  name: '',
  company: '',
  phone: '',
  email: '',
  eventType: '',
  eventDate: '',
  city: '',
  country: 'Colombia',
  budget: '',
  message: '',
  privacy: false,
  website: '',
};

const FIELD_IDS: Record<string, string> = {
  name: 'lead-name',
  company: 'lead-company',
  phone: 'lead-phone',
  email: 'lead-email',
  eventType: 'lead-eventType',
  eventDate: 'lead-eventDate',
  city: 'lead-city',
  country: 'lead-country',
  budget: 'lead-budget',
  message: 'lead-message',
  privacy: 'lead-privacy',
};

const SERVER_ERROR_CODES = new Set([
  'generic',
  'rate_limited',
  'email_unavailable',
  'token',
  'server_error',
]);

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function BookingForm({ locale }: BookingFormProps) {
  const t = useTranslations('booking');

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const tokenRef = useRef<string | null>(null);
  const isSubmitting = status === 'submitting';
  const minDate = getTodayInBogota();

  // Token antispam emitido al abrir el formulario (marca de tiempo firmada).
  useEffect(() => {
    let active = true;

    async function loadToken() {
      try {
        const response = await fetch('/api/form-token', { cache: 'no-store' });
        if (!response.ok) return;
        const data = (await response.json()) as { token?: string };
        if (active && data.token) tokenRef.current = data.token;
      } catch {
        // Si falla, se solicitará un token nuevo al enviar.
      }
    }

    void loadToken();

    return () => {
      active = false;
    };
  }, []);

  async function fetchFreshToken(): Promise<string> {
    const response = await fetch('/api/form-token', { cache: 'no-store' });
    if (!response.ok) throw new Error('token_unavailable');
    const data = (await response.json()) as { token?: string };
    if (!data.token) throw new Error('token_unavailable');
    tokenRef.current = data.token;
    return data.token;
  }

  function errorText(code: string): string {
    return SERVER_ERROR_CODES.has(code) ? t(`errors.${code}`) : t('errors.server_error');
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

  function updateField(field: keyof FormState, value: string | boolean) {
    setForm((previous) => ({ ...previous, [field]: value }));

    if (field !== 'website' && errors[field]) {
      setErrors((previous) => {
        const next = { ...previous };
        delete next[field];
        return next;
      });
    }

    if (serverError) setServerError(null);
    if (status === 'error') setStatus('idle');
  }

  function fieldError(field: string) {
    const code = errors[field];
    if (!code) return null;
    const id = FIELD_IDS[field];

    return (
      <p id={`${id}-error`} className="field-error">
        <LuCircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{t(`errors.${code}`)}</span>
      </p>
    );
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const validation = leadFieldsSchema.safeParse({
      name: form.name,
      company: form.company,
      phone: form.phone,
      email: form.email,
      eventType: form.eventType,
      eventDate: form.eventDate,
      city: form.city,
      country: form.country,
      budget: form.budget,
      message: form.message,
      privacy: form.privacy,
    });

    if (!validation.success) {
      const fieldErrors = collectFieldErrors(validation.error);
      setErrors(fieldErrors);
      setServerError('generic');
      setStatus('error');
      focusFirstError(fieldErrors);
      return;
    }

    setErrors({});
    setServerError(null);
    setStatus('submitting');

    try {
      let token = tokenRef.current;

      if (!token) {
        token = await fetchFreshToken();
        // Deja pasar el tiempo mínimo de llenado que exige el servidor.
        await wait(2800);
      }

      async function post(tokenToUse: string) {
        const response = await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...validation.data,
            locale,
            token: tokenToUse,
            website: form.website,
          }),
        });

        let body: {
          ok?: boolean;
          error?: string;
          fields?: Record<string, string>;
        } = {};

        try {
          body = (await response.json()) as typeof body;
        } catch {
          body = {};
        }

        return { response, body };
      }

      let { response, body } = await post(token);

      // Si el token caducó (por ejemplo, tras dejar la página abierta), se renueva y reintenta una vez.
      if (body.error === 'token_expired' || body.error === 'token_invalid') {
        token = await fetchFreshToken();
        await wait(2800);
        const retry = await post(token);
        response = retry.response;
        body = retry.body;
      }

      if (response.ok && body.ok) {
        setForm(INITIAL_FORM);
        setErrors({});
        setServerError(null);
        setStatus('success');
        return;
      }

      if (body.error === 'validation' && body.fields) {
        setErrors(body.fields);
        setServerError('generic');
        setStatus('error');
        focusFirstError(body.fields);
        return;
      }

      if (body.error === 'token_expired' || body.error === 'token_invalid') {
        setServerError('token');
        setStatus('error');
        return;
      }

      if (body.error && SERVER_ERROR_CODES.has(body.error)) {
        setServerError(body.error);
        setStatus('error');
        return;
      }

      setServerError('server_error');
      setStatus('error');
    } catch {
      setServerError('server_error');
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mt-8 rounded-3xl border border-gold/25 bg-gold/[0.06] px-6 py-10 text-center sm:px-10"
      >
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold text-ink shadow-[0_18px_35px_-12px_rgba(233,182,77,0.8)]">
          <LuCircleCheck aria-hidden="true" className="h-8 w-8" />
        </span>
        <h3 className="mt-5 font-display text-4xl leading-none tracking-[0.03em] text-cream">
          {t('form.successTitle')}
        </h3>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-sand">
          {t('form.successText')}
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus('idle');
            setServerError(null);
          }}
          className="btn-outline mt-7"
        >
          {t('form.sendAnother')}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submitForm} noValidate aria-busy={isSubmitting} className="mt-8">
      {serverError ? (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-[#ff8b95]/40 bg-[#ff8b95]/10 p-4 text-sm"
        >
          <LuCircleAlert
            aria-hidden="true"
            className="mt-0.5 h-5 w-5 shrink-0 text-[#ffb3ba]"
          />
          <div>
            <p className="font-bold text-cream">{t('form.errorTitle')}</p>
            <p className="mt-1 leading-relaxed text-sand">{errorText(serverError)}</p>
          </div>
        </div>
      ) : null}

      <fieldset
        disabled={isSubmitting}
        className="m-0 min-w-0 space-y-5 border-0 p-0 disabled:opacity-70"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="lead-name" className="field-label">
              {t('form.name')}
            </label>
            <input
              id="lead-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength={100}
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'lead-name-error' : undefined}
              className="field"
            />
            {fieldError('name')}
          </div>

          <div>
            <label htmlFor="lead-company" className="field-label">
              {t('form.company')}
            </label>
            <input
              id="lead-company"
              name="company"
              type="text"
              autoComplete="organization"
              maxLength={120}
              value={form.company}
              onChange={(event) => updateField('company', event.target.value)}
              aria-invalid={Boolean(errors.company)}
              aria-describedby={errors.company ? 'lead-company-error' : undefined}
              className="field"
            />
            {fieldError('company')}
          </div>

          <div>
            <label htmlFor="lead-email" className="field-label">
              {t('form.email')}
            </label>
            <input
              id="lead-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              maxLength={160}
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'lead-email-error' : undefined}
              className="field"
            />
            {fieldError('email')}
          </div>

          <div>
            <label htmlFor="lead-phone" className="field-label">
              {t('form.phone')}
            </label>
            <input
              id="lead-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              maxLength={25}
              value={form.phone}
              onChange={(event) => updateField('phone', event.target.value)}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'lead-phone-error' : undefined}
              className="field"
            />
            {fieldError('phone')}
          </div>

          <div>
            <label htmlFor="lead-eventType" className="field-label">
              {t('form.eventType')}
            </label>
            <select
              id="lead-eventType"
              name="eventType"
              required
              value={form.eventType}
              onChange={(event) => updateField('eventType', event.target.value)}
              aria-invalid={Boolean(errors.eventType)}
              aria-describedby={errors.eventType ? 'lead-eventType-error' : undefined}
              className="field"
            >
              <option value="" disabled>
                {t('form.selectPlaceholder')}
              </option>
              {EVENT_TYPE_VALUES.map((eventType) => (
                <option key={eventType} value={eventType}>
                  {t(`form.eventTypes.${eventType}`)}
                </option>
              ))}
            </select>
            {fieldError('eventType')}
          </div>

          <div>
            <label htmlFor="lead-eventDate" className="field-label">
              {t('form.eventDate')}
            </label>
            <input
              id="lead-eventDate"
              name="eventDate"
              type="date"
              min={minDate}
              required
              value={form.eventDate}
              onChange={(event) => updateField('eventDate', event.target.value)}
              aria-invalid={Boolean(errors.eventDate)}
              aria-describedby={errors.eventDate ? 'lead-eventDate-error' : undefined}
              className="field"
            />
            {fieldError('eventDate')}
          </div>

          <div>
            <label htmlFor="lead-city" className="field-label">
              {t('form.city')}
            </label>
            <input
              id="lead-city"
              name="city"
              type="text"
              autoComplete="address-level2"
              required
              maxLength={100}
              value={form.city}
              onChange={(event) => updateField('city', event.target.value)}
              aria-invalid={Boolean(errors.city)}
              aria-describedby={errors.city ? 'lead-city-error' : undefined}
              className="field"
            />
            {fieldError('city')}
          </div>

          <div>
            <label htmlFor="lead-country" className="field-label">
              {t('form.country')}
            </label>
            <input
              id="lead-country"
              name="country"
              type="text"
              autoComplete="country-name"
              required
              maxLength={80}
              value={form.country}
              onChange={(event) => updateField('country', event.target.value)}
              aria-invalid={Boolean(errors.country)}
              aria-describedby={errors.country ? 'lead-country-error' : undefined}
              className="field"
            />
            {fieldError('country')}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="lead-budget" className="field-label">
              {t('form.budget')}
            </label>
            <select
              id="lead-budget"
              name="budget"
              value={form.budget}
              onChange={(event) => updateField('budget', event.target.value)}
              aria-invalid={Boolean(errors.budget)}
              aria-describedby={errors.budget ? 'lead-budget-error' : undefined}
              className="field"
            >
              <option value="">{t('form.selectPlaceholder')}</option>
              {BUDGET_VALUES.map((budget) => (
                <option key={budget} value={budget}>
                  {t(`form.budgets.${budget}`)}
                </option>
              ))}
            </select>
            {fieldError('budget')}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="lead-message" className="field-label">
              {t('form.message')}
            </label>
            <textarea
              id="lead-message"
              name="message"
              rows={6}
              required
              minLength={10}
              maxLength={2000}
              placeholder={t('form.messagePlaceholder')}
              value={form.message}
              onChange={(event) => updateField('message', event.target.value)}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? 'lead-message-error' : undefined}
              className="field resize-y"
            />
            {fieldError('message')}
          </div>
        </div>

        {/* Honeypot: invisible para personas, atractivo para bots. */}
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor="lead-website">Website</label>
          <input
            id="lead-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(event) => updateField('website', event.target.value)}
          />
        </div>

        <div>
          <div className="flex items-start gap-3">
            <input
              id="lead-privacy"
              name="privacy"
              type="checkbox"
              required
              checked={form.privacy}
              onChange={(event) => updateField('privacy', event.target.checked)}
              aria-invalid={Boolean(errors.privacy)}
              aria-describedby={errors.privacy ? 'lead-privacy-error' : undefined}
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-white/30 bg-ink accent-[#e9b64d]"
            />
            <label htmlFor="lead-privacy" className="cursor-pointer text-sm leading-relaxed text-sand">
              {t('form.privacy')}
            </label>
          </div>
          <Link
            href="/privacidad"
            className="mt-2 ml-8 inline-flex text-sm font-bold text-gold underline decoration-gold/35 underline-offset-4 transition hover:text-gold-soft"
          >
            {t('form.privacyLink')}
          </Link>
          {fieldError('privacy')}
        </div>

        <div className="pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className={cn('btn-gold w-full sm:w-auto sm:min-w-64')}
          >
            {isSubmitting ? (
              <>
                <LuLoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                {t('form.sending')}
              </>
            ) : (
              <>
                {t('form.submit')}
                <LuArrowRight aria-hidden="true" className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </fieldset>
    </form>
  );
}
