import { createContext, useContext } from 'react'

export const CART_BUTTON_ID = 'cart-button'
/** Matches Tailwind's `lg` breakpoint, where the cart sits beside the items. */
export const DESKTOP_QUERY = '(min-width: 1024px)'

export interface CartViewValue {
  /** True when the cart is beside the items (large screens). */
  isDesktop: boolean
  /** True while the cart is shown full screen over the page (small screens). */
  isOverlay: boolean
  openCart: () => void
  closeCart: () => void
}

export const CartViewContext = createContext<CartViewValue | null>(null)

export function useCartView(): CartViewValue {
  const value = useContext(CartViewContext)
  if (!value) throw new Error('useCartView must be used inside <CartViewProvider>')
  return value
}
