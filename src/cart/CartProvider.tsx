import { useEffect, useMemo, useReducer, type ReactNode } from 'react'
import type { PrasadamItem } from '../api'
import { CartContext, type CartContextValue } from './CartContext'
import { cartCount, cartReducer, cartTotal } from './cartReducer'
import { loadCart, saveCart } from './cartStorage'

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, loadCart)

  // Save on every change so the cart survives a page refresh.
  useEffect(() => saveCart(state), [state])

  const value = useMemo<CartContextValue>(
    () => ({
      templeId: state.templeId,
      lines: state.lines,
      total: cartTotal(state.lines),
      count: cartCount(state.lines),
      selectTemple: (templeId) => dispatch({ type: 'selectTemple', templeId }),
      addItem: (item: PrasadamItem) => dispatch({ type: 'add', item }),
      setQuantity: (itemId, quantity) => dispatch({ type: 'setQuantity', itemId, quantity }),
      removeItem: (itemId) => dispatch({ type: 'remove', itemId }),
      clear: () => dispatch({ type: 'clear' }),
    }),
    [state],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
