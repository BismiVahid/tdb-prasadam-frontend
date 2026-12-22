import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { CART_BUTTON_ID, CartViewContext, DESKTOP_QUERY, type CartViewValue } from './CartViewContext'

/**
 * Small screens show the cart only when the cart icon is tapped, full screen over the page.
 * This provider holds that open/closed state, closes on Escape, and returns focus to the icon.
 */
export function CartViewProvider({ children }: { children: ReactNode }) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const [open, setOpen] = useState(false)
  const isOverlay = open && !isDesktop

  const openCart = useCallback(() => setOpen(true), [])
  const closeCart = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!isOverlay) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOverlay])

  // When the overlay closes, give focus back to the cart icon that opened it.
  const wasOverlay = useRef(false)
  useEffect(() => {
    if (wasOverlay.current && !isOverlay) document.getElementById(CART_BUTTON_ID)?.focus()
    wasOverlay.current = isOverlay
  }, [isOverlay])

  const value = useMemo<CartViewValue>(
    () => ({ isDesktop, isOverlay, openCart, closeCart }),
    [isDesktop, isOverlay, openCart, closeCart],
  )

  return <CartViewContext.Provider value={value}>{children}</CartViewContext.Provider>
}
