'use client';

import { useSyncExternalStore } from 'react';

export type CartLine = {
  productId: string;
  quantity: number;
};

type CartState = {
  items: CartLine[];
  ready: boolean;
};

export const CART_STORAGE_KEY = 'dm-cart-v1';
export const MAX_ITEM_QTY = 10;

const EMPTY_STATE: CartState = { items: [], ready: false };

let state: CartState = EMPTY_STATE;
let initialized = false;
const listeners = new Set<() => void>();

function sanitizeLines(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];

  const byId = new Map<string, number>();

  for (const raw of value) {
    if (!raw || typeof raw !== 'object') continue;
    const productId = (raw as { productId?: unknown }).productId;
    const quantity = (raw as { quantity?: unknown }).quantity;

    if (typeof productId !== 'string' || !productId) continue;
    if (typeof quantity !== 'number' || !Number.isFinite(quantity)) continue;

    const cleanQuantity = Math.min(MAX_ITEM_QTY, Math.max(1, Math.floor(quantity)));
    const current = byId.get(productId) ?? 0;
    byId.set(productId, Math.min(MAX_ITEM_QTY, current + cleanQuantity));
  }

  return Array.from(byId, ([productId, quantity]) => ({ productId, quantity }));
}

function readFromStorage(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    return raw ? sanitizeLines(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

function persist(items: CartLine[]): void {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Si el navegador bloquea el almacenamiento, el carrito sigue funcionando en memoria.
  }
}

function emit(): void {
  for (const listener of listeners) listener();
}

function ensureInitialized(): void {
  if (initialized) return;
  initialized = true;
  state = { items: readFromStorage(), ready: true };
}

function commit(items: CartLine[]): void {
  state = { items, ready: true };
  persist(items);
  emit();
}

function handleStorage(event: StorageEvent): void {
  if (event.key !== CART_STORAGE_KEY) return;
  let items: CartLine[] = [];
  try {
    items = event.newValue ? sanitizeLines(JSON.parse(event.newValue)) : [];
  } catch {
    items = [];
  }
  state = { items, ready: true };
  emit();
}

function subscribe(listener: () => void): () => void {
  ensureInitialized();
  listeners.add(listener);
  window.addEventListener('storage', handleStorage);
  // Notifica la carga inicial del carrito para pasar de `ready: false` a `ready: true`.
  listener();

  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
}

function getSnapshot(): CartState {
  return state;
}

function getServerSnapshot(): CartState {
  return EMPTY_STATE;
}

export function useCart() {
  const current = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const count = current.items.reduce((total, item) => total + item.quantity, 0);

  return {
    items: current.items,
    ready: current.ready,
    count,
    addItem: addToCart,
    setQuantity: setCartQuantity,
    removeItem: removeFromCart,
    clear: clearCart,
  };
}

export function addToCart(productId: string, quantity = 1): void {
  ensureInitialized();
  const cleanQuantity = Math.min(MAX_ITEM_QTY, Math.max(1, Math.floor(quantity)));
  const existing = state.items.find((item) => item.productId === productId);

  const items = existing
    ? state.items.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(MAX_ITEM_QTY, item.quantity + cleanQuantity) }
          : item,
      )
    : [...state.items, { productId, quantity: cleanQuantity }];

  commit(items);
}

export function setCartQuantity(productId: string, quantity: number): void {
  ensureInitialized();
  const cleanQuantity = Math.min(MAX_ITEM_QTY, Math.max(1, Math.floor(quantity)));
  commit(
    state.items.map((item) =>
      item.productId === productId ? { ...item, quantity: cleanQuantity } : item,
    ),
  );
}

export function removeFromCart(productId: string): void {
  ensureInitialized();
  commit(state.items.filter((item) => item.productId !== productId));
}

export function clearCart(): void {
  ensureInitialized();
  commit([]);
}
