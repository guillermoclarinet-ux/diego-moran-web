import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import {
  LuArrowRight,
  LuCircleAlert,
  LuCircleCheck,
  LuCircleX,
  LuClock,
  LuRotateCcw,
} from 'react-icons/lu';
import { ClearCartOnSuccess } from '@/components/store/ClearCartOnSuccess';
import { StoreUnderConstruction } from '@/components/store/StoreUnderConstruction';
import { getProductById } from '@/data/products';
import { storeConfig } from '@/data/site';
import { Link } from '@/i18n/navigation';
import { resolveLocale } from '@/i18n/resolve-locale';
import { notifyOrderApproved } from '@/lib/order-notifications';
import {
  ORDER_COOKIE_NAME,
  getOrder,
  updateOrder,
  verifyOrderToken,
  type Order,
  type OrderStatus,
} from '@/lib/orders';
import { copToCents, formatCop } from '@/lib/pricing';
import { buildPageMetadata } from '@/lib/seo';
import { fetchWompiTransaction, getWompiConfig, type WompiTransaction } from '@/lib/wompi';
import { pickLocalized, type AppLocale } from '@/types/content';

type ConfirmationPageProps = {
  params: Promise<{ locale: string; reference: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const dynamic = 'force-dynamic';

const REFERENCE_PATTERN = /^DM-[A-Z0-9-]{4,40}$/;
const TRANSACTION_ID_PATTERN = /^[A-Za-z0-9_-]{4,80}$/;
const KNOWN_STATUSES = new Set<OrderStatus>([
  'APPROVED',
  'DECLINED',
  'VOIDED',
  'ERROR',
  'PENDING',
  'UNKNOWN',
]);

export async function generateMetadata({ params }: ConfirmationPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'meta.confirmation' });

  return buildPageMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/tienda',
    noIndex: true,
  });
}

function normalizeStatus(value: string): OrderStatus {
  return KNOWN_STATUSES.has(value as OrderStatus) ? (value as OrderStatus) : 'UNKNOWN';
}

type StatusView = {
  titleKey: 'approved.title' | 'pending.title' | 'declined.title' | 'pendingReview.title' | 'demoApproved.title' | 'demoDeclined.title';
  textKey: 'approved.text' | 'pending.text' | 'declined.text' | 'pendingReview.text' | 'demoApproved.text' | 'demoDeclined.text';
  tone: 'success' | 'declined' | 'pending';
};

function getStatusView(status: OrderStatus): StatusView {
  switch (status) {
    case 'APPROVED':
      return { titleKey: 'approved.title', textKey: 'approved.text', tone: 'success' };
    case 'DEMO_APPROVED':
      return { titleKey: 'demoApproved.title', textKey: 'demoApproved.text', tone: 'success' };
    case 'DECLINED':
    case 'VOIDED':
    case 'ERROR':
      return { titleKey: 'declined.title', textKey: 'declined.text', tone: 'declined' };
    case 'DEMO_DECLINED':
      return { titleKey: 'demoDeclined.title', textKey: 'demoDeclined.text', tone: 'declined' };
    case 'UNKNOWN':
      return { titleKey: 'pendingReview.title', textKey: 'pendingReview.text', tone: 'pending' };
    default:
      return { titleKey: 'pending.title', textKey: 'pending.text', tone: 'pending' };
  }
}

const TONE_BADGE: Record<StatusView['tone'], string> = {
  success: 'border-gold/45 bg-gold/15 text-gold shadow-[0_20px_45px_-18px_rgba(233,182,77,0.75)]',
  declined: 'border-red-bright/50 bg-red/15 text-[#ff9aa3] shadow-[0_20px_45px_-18px_rgba(201,20,38,0.8)]',
  pending: 'border-white/20 bg-white/[0.07] text-gold-soft shadow-[0_20px_45px_-18px_rgba(0,0,0,0.8)]',
};

function StatusIcon({ tone }: { tone: StatusView['tone'] }) {
  let icon: ReactNode;
  if (tone === 'success') icon = <LuCircleCheck aria-hidden="true" className="h-8 w-8" />;
  else if (tone === 'declined') icon = <LuCircleX aria-hidden="true" className="h-8 w-8" />;
  else icon = <LuClock aria-hidden="true" className="h-8 w-8" />;

  return (
    <span
      aria-hidden="true"
      className={`grid h-16 w-16 shrink-0 place-items-center rounded-full border sm:h-20 sm:w-20 ${TONE_BADGE[tone]}`}
    >
      {icon}
    </span>
  );
}

export default async function ConfirmationPage({ params, searchParams }: ConfirmationPageProps) {
  const { locale: rawLocale, reference: rawReference } = await params;
  const locale: AppLocale = resolveLocale(rawLocale);

  if (storeConfig.underConstruction) {
    return <StoreUnderConstruction locale={locale} />;
  }

  const reference = rawReference.trim().toUpperCase();

  if (!REFERENCE_PATTERN.test(reference)) notFound();

  const resolvedSearch = await searchParams;
  const rawId = Array.isArray(resolvedSearch.id) ? resolvedSearch.id[0] : resolvedSearch.id;
  const queryTransactionId =
    typeof rawId === 'string' && TRANSACTION_ID_PATTERN.test(rawId) ? rawId : null;

  const t = await getTranslations({ locale, namespace: 'confirmation' });

  // 1. Pedido: primero la cookie firmada del navegador (contiene los detalles) y luego el almacén.
  const cookieStore = await cookies();
  const token = cookieStore.get(ORDER_COOKIE_NAME)?.value;
  const tokenOrder = token ? verifyOrderToken(token) : null;
  const storedOrder = getOrder(reference);
  const order: Order | null =
    tokenOrder?.reference === reference
      ? tokenOrder
      : storedOrder?.reference === reference
        ? storedOrder
        : null;

  let transactionId = queryTransactionId ?? order?.transactionId ?? storedOrder?.transactionId ?? null;
  let status: OrderStatus = 'PENDING';
  let transaction: WompiTransaction | null = null;

  if (order?.mode === 'demo') {
    const candidates = [tokenOrder?.status, storedOrder?.status, order.status];
    const demoStatus = candidates.find(
      (candidate): candidate is OrderStatus =>
        candidate === 'DEMO_APPROVED' || candidate === 'DEMO_DECLINED',
    );
    status = demoStatus ?? 'PENDING';
  } else if (order?.mode === 'wompi') {
    // Estado guardado por el webhook (si esta instancia lo recibió).
    status = order.status !== 'PENDING' ? order.status : (storedOrder?.status ?? 'PENDING');

    const config = getWompiConfig();
    const sameEnvironment = !order.wompiEnv || config?.env === order.wompiEnv;

    if (transactionId && config && sameEnvironment) {
      const lookup = await fetchWompiTransaction(config, transactionId);
      if (lookup.ok) {
        transaction = lookup.transaction;
        transactionId = transaction.id;

        if (
          transaction.reference === reference &&
          transaction.currency === 'COP' &&
          transaction.amount_in_cents === copToCents(order.totalCop)
        ) {
          status = normalizeStatus(transaction.status);
        } else {
          // La transacción no corresponde a este pedido: no se altera el estado por seguridad.
          status = order.status !== 'PENDING' ? order.status : 'UNKNOWN';
        }
      } else {
        // No se pudo consultar: se conserva el estado conocido o queda pendiente de verificación.
        status = order.status;
      }
    }
  } else {
    // Sin pedido en este dispositivo: si Wompi devolvió un ID de transacción, se consulta su estado.
    status = 'UNKNOWN';
    const config = getWompiConfig();
    if (transactionId && config) {
      const lookup = await fetchWompiTransaction(config, transactionId);
      if (lookup.ok) {
        transaction = lookup.transaction;
        transactionId = transaction.id;
        status =
          transaction.reference === reference ? normalizeStatus(transaction.status) : 'UNKNOWN';
      }
    }
  }

  if (order && (status === 'APPROVED' || status === 'DEMO_APPROVED')) {
    const approvedOrder: Order = { ...order, status, transactionId };
    updateOrder(reference, { status, transactionId });
    // Envía los correos una única vez (el webhook o esta página, quien llegue primero).
    await notifyOrderApproved(reference, transactionId, approvedOrder);
  }

  const view = getStatusView(status);
  const title = t(view.titleKey);
  const text = t(view.textKey);
  const approved = status === 'APPROVED' || status === 'DEMO_APPROVED';
  const declined =
    status === 'DECLINED' ||
    status === 'VOIDED' ||
    status === 'ERROR' ||
    status === 'DEMO_DECLINED';

  const lines = order
    ? order.items.map((item) => {
        const product = getProductById(item.productId);
        return {
          id: item.productId,
          name: product ? pickLocalized(product.name, locale) : item.productId,
          quantity: item.quantity,
          lineTotalCop: item.lineTotalCop,
        };
      })
    : [];

  const transactionTotalCop =
    !order && transaction && transaction.currency === 'COP'
      ? Math.round(transaction.amount_in_cents / 100)
      : null;

  return (
    <>
      {approved ? <ClearCartOnSuccess /> : null}

      <section className="warm-stage relative overflow-hidden border-b border-white/10">
        <div aria-hidden="true" className="pattern-grid absolute inset-0 opacity-30" />
        <div
          aria-hidden="true"
          className="absolute -top-24 right-[-5rem] h-80 w-80 rounded-full bg-red/20 blur-[110px]"
        />
        <div className="container-site relative py-14 sm:py-20">
          <p className="eyebrow">{t('eyebrow')}</p>
          <div className="mt-7 flex flex-col gap-6 sm:flex-row sm:items-start">
            <StatusIcon tone={view.tone} />
            <div>
              <h1 className="display-title text-[clamp(2.8rem,7vw,5.2rem)]">{title}</h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-sand sm:text-lg">
                {text}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-site grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div className="card p-6 sm:p-8">
            <h2 className="font-display text-3xl leading-none tracking-[0.03em] text-cream sm:text-4xl">
              {t('orderSummary')}
            </h2>

            {order ? (
              <>
                <ul className="mt-6 divide-y divide-white/10">
                  {lines.map((line) => (
                    <li
                      key={line.id}
                      className="flex items-start justify-between gap-4 py-3 first:pt-0"
                    >
                      <div className="min-w-0">
                        <p className="text-sm leading-snug font-bold text-cream">{line.name}</p>
                        <p className="mt-1 text-xs text-sand/70">× {line.quantity}</p>
                      </div>
                      <p className="shrink-0 text-sm font-bold text-cream">
                        {formatCop(line.lineTotalCop, locale)}
                      </p>
                    </li>
                  ))}
                </ul>

                <dl className="mt-3 space-y-3 border-t border-white/10 pt-4 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-sand">{t('subtotal')}</dt>
                    <dd className="font-bold text-cream">
                      {formatCop(order.subtotalCop, locale)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-sand">{t('shipping')}</dt>
                    <dd className="font-bold text-cream">
                      {order.shippingCop === 0
                        ? t('shippingFree')
                        : formatCop(order.shippingCop, locale)}
                    </dd>
                  </div>
                  <div className="flex items-end justify-between gap-4 border-t border-white/10 pt-4">
                    <dt className="text-base font-extrabold text-cream">{t('total')}</dt>
                    <dd className="font-display text-[2.2rem] leading-none tracking-[0.03em] text-gold">
                      {formatCop(order.totalCop, locale)}
                    </dd>
                  </div>
                </dl>
              </>
            ) : (
              <div className="mt-5">
                <p className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-sand">
                  <LuCircleAlert
                    aria-hidden="true"
                    className="mt-0.5 h-5 w-5 shrink-0 text-gold"
                  />
                  <span>{t('missingOrder')}</span>
                </p>
                {transactionTotalCop !== null ? (
                  <dl className="mt-4 flex items-end justify-between gap-4 border-t border-white/10 pt-4">
                    <dt className="text-base font-extrabold text-cream">{t('total')}</dt>
                    <dd className="font-display text-[2.2rem] leading-none tracking-[0.03em] text-gold">
                      {formatCop(transactionTotalCop, locale)}
                    </dd>
                  </dl>
                ) : null}
              </div>
            )}
          </div>

          <aside className="card p-6 sm:p-8 lg:sticky lg:top-28">
            <dl className="space-y-5">
              <div>
                <dt className="text-[0.64rem] font-extrabold tracking-[0.2em] text-gold uppercase">
                  {t('reference')}
                </dt>
                <dd className="mt-1.5 font-mono text-sm font-bold break-all text-cream">
                  {reference}
                </dd>
              </div>

              <div>
                <dt className="text-[0.64rem] font-extrabold tracking-[0.2em] text-gold uppercase">
                  {t('status')}
                </dt>
                <dd className="mt-2">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[0.66rem] font-extrabold tracking-[0.14em] uppercase ${TONE_BADGE[view.tone]}`}
                  >
                    {t(`statusLabels.${status}`)}
                  </span>
                </dd>
              </div>

              {transactionId ? (
                <div>
                  <dt className="text-[0.64rem] font-extrabold tracking-[0.2em] text-gold uppercase">
                    {t('transactionId')}
                  </dt>
                  <dd className="mt-1.5 font-mono text-xs break-all text-sand">{transactionId}</dd>
                </div>
              ) : null}
            </dl>

            <div className="mt-7 flex flex-col gap-3 border-t border-white/10 pt-6">
              {declined ? (
                <Link href="/tienda/carrito" className="btn-primary w-full">
                  <LuRotateCcw aria-hidden="true" className="h-4 w-4" />
                  {t('retry')}
                </Link>
              ) : null}
              <Link href="/tienda" className="btn-gold w-full">
                {t('backStore')}
                <LuArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link href="/" className="btn-outline w-full">
                {t('goHome')}
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
