'use client';

import { useEffect } from 'react';
import { clearCart } from '@/lib/cart-store';

/**
 * Vacía el carrito una sola vez cuando la confirmación muestra un pago aprobado.
 * Se renderiza únicamente en ese caso, después de que la página validó el estado.
 */
export function ClearCartOnSuccess() {
  useEffect(() => {
    clearCart();
  }, []);

  return (
    <span hidden aria-hidden="true" data-cart-cleared="true" />
  );
}
