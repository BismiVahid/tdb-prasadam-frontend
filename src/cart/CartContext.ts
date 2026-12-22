import { createContext, useContext } from 'react'
import type { PrasadamItem } from '../api'
import type { CartLine } from './cartReducer'

export interface CartContextValue {
  templeId: string | null
  lines: CartLine[]
  total: number
  count: number
  selectTemple: (templeId: string) => void
  addItem: (item: PrasadamItem) => void
  setQuantity: (itemId: string, quantity: number) => void
  removeItem: (itemId: string) => void
  clear: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export function useCart(): CartContextValue {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart must be used inside <CartProvider>')
  return value
}
