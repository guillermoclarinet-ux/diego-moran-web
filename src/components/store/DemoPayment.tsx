'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { LuArrowRight, LuCircleAlert, LuCircleX, LuLoaderCircle, LuShieldCheck } from 'react-icons/lu';
import { cn } from '@/lib/cn';

type DemoPaymentProps = {
  reference: string;
  /** Total del pedido para mostrarlo en el botón simulado. */
  totalLabel: string;
};

type Outcome = 'approved' | 'declined';

/** Botones del pago simulado (modo demostración cuando Wompi no está configurado). */
export function DemoPayment({ reference, totalLabel }: DemoPaymentProps) {
  const t = useTranslations('demo');
  const tCheckout = useTranslations('checkout');
  const [pending, setPending] = useState<Outcome | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function resolve(outcome: Outcome) {
    if (pending) return;
    setPending(outcome);
    setError(null);

    try {
      const response = await fetch('/api/demo/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference, outcome }),
      });

      let body: { ok?: boolean; redirectUrl?: string; error?: string } = {};
      try {
        body = (await response.json()) as typeof body;
      } catch {
        body = {};
      }

      if (response.ok && body.ok && typeof body.redirectUrl === 'string') {
        window.location.assign(body.redirectUrl);
        return;
      }

      if (response.status === 404) setError(t('noOrder'));
      else if (body.error === 'rate_limited') setError(tCheckout('errors.rate_limited'));
      else setError(tCheckout('errors.server_error'));
      setPending(null);
    } catch {
      setError(tCheckout('errors.server_error'));
      setPending(null);
    }
  }

  return (
    <div>
      {error ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-2xl border border-[#ff8b95]/40 bg-[#ff8b95]/10 p-4 text-sm"
        >
          <LuCircleAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#ffb3ba]" />
          <p className="leading-relaxed text-sand">{error}</p>
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => resolve('approved')}
          disabled={pending !== null}
          className="btn-gold w-full"
        >
          {pending === 'approved' ? (
            <LuLoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <LuShieldCheck aria-hidden="true" className="h-4 w-4" />
          )}
          {t('approve')} · {totalLabel}
        </button>

        <button
          type="button"
          onClick={() => resolve('declined')}
          disabled={pending !== null}
          className={cn('btn-outline w-full')}
        >
          {pending === 'declined' ? (
            <LuLoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <LuCircleX aria-hidden="true" className="h-4 w-4" />
          )}
          {t('decline')}
        </button>
      </div>

      <p className="mt-4 flex items-center justify-center gap-2 text-xs text-sand/70">
        <LuArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-gold" />
        {t('text')}
      </p>
    </div>
  );
}
