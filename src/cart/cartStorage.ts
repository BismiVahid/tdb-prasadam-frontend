import { emptyCart, type CartLine, type CartState } from './cartReducer'

export const CART_STORAGE_KEY = 'tdb-prasadam-cart'

function isLine(value: unknown): value is CartLine {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.itemId === 'string' &&
    typeof v.name === 'string' &&
    typeof v.unitPrice === 'number' &&
    Number.isInteger(v.quantity) &&
    (v.quantity as number) > 0
  )
}

/** Reads the saved cart. Anything missing or malformed gives an empty cart. */
export function loadCart(): CartState {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return emptyCart
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return emptyCart
    const { templeId, lines } = parsed as Record<string, unknown>
    if (!(templeId === null || typeof templeId === 'string')) return emptyCart
    if (!Array.isArray(lines) || !lines.every(isLine)) return emptyCart
    return { templeId, lines }
  } catch {
    return emptyCart
  }
}

export function saveCart(state: CartState): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage full or blocked: the cart still works, it just won't survive a refresh.
  }
}
