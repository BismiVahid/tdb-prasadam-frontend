import { useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../cart/CartContext'
import { CART_BUTTON_ID, useCartView } from '../cart/CartViewContext'

function CartIcon() {
  return (
    <svg
      aria-hidden="true"
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="18" cy="20" r="1.5" />
      <path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 7H6" />
    </svg>
  )
}

/** Shopping-cart icon with an item count. Shows the cart when pressed. */
export function CartButton() {
  const { count } = useCart()
  const { isDesktop, openCart } = useCartView()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const label = count === 0 ? 'Cart, empty' : `Cart, ${count} ${count === 1 ? 'item' : 'items'}`

  function handleClick() {
    if (pathname !== '/') navigate('/')
    if (isDesktop) {
      // The cart is already beside the items: scroll to it and move focus there.
      document.getElementById('cart')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
      document.getElementById('cart-heading')?.focus()
    } else {
      openCart()
    }
  }

  return (
    <>
      <button
        type="button"
        id={CART_BUTTON_ID}
        onClick={handleClick}
        aria-label={label}
        className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 text-white hover:bg-orange-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <CartIcon />
        {count > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -top-0.5 min-w-5 rounded-full bg-amber-300 px-1 text-center text-xs font-bold leading-5 text-orange-950"
          >
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>
      {/* Announces changes to screen reader users when items are added or removed. */}
      <span role="status" className="sr-only">
        {count} {count === 1 ? 'item' : 'items'} in cart
      </span>
    </>
  )
}
