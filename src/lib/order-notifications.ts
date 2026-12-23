import { sendOrderEmails } from './order-mail';
import {
  claimOrderNotification,
  getOrder,
  releaseOrderNotification,
  saveOrder,
  updateOrder,
  type Order,
} from './orders';

/**
 * Envía (una sola vez) los correos de un pedido aprobado.
 * Se invoca desde el webhook de Wompi, desde la página de confirmación y desde
 * el modo demostración. La marca `notified` del pedido evita duplicados.
 *
 * `fallbackOrder` permite enviar los correos aunque el pedido no esté en el
 * almacén de esta instancia (por ejemplo, un arranque en frío en serverless):
 * la página de confirmación pasa el pedido recuperado de la cookie firmada.
 */
export async function notifyOrderApproved(
  reference: string,
  transactionId: string | null,
  fallbackOrder: Order | null = null,
): Promise<boolean> {
  let order = getOrder(reference);

  if (!order && fallbackOrder && fallbackOrder.reference === reference) {
    saveOrder(fallbackOrder);
    order = getOrder(reference);
  }

  if (!order) return false;
  if (order.status !== 'APPROVED' && order.status !== 'DEMO_APPROVED') return false;
  if (!claimOrderNotification(reference)) return true;

  const resolvedTransactionId = transactionId ?? order.transactionId;
  const result = await sendOrderEmails(order, resolvedTransactionId);

  if (!result.ok) {
    releaseOrderNotification(reference);
    console.error(`[orders] No se pudieron enviar los correos del pedido ${reference}.`);
    return false;
  }

  // Conserva el ID de transacción para mostrarlo en la confirmación.
  if (resolvedTransactionId && resolvedTransactionId !== order.transactionId) {
    updateOrder(reference, { transactionId: resolvedTransactionId });
  }

  return true;
}
