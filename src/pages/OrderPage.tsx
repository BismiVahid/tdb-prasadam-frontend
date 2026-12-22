import { useEffect, useId, useRef, useState } from 'react'
import type { Order } from '../api'
import { useCart } from '../cart/CartContext'
import { useCartView } from '../cart/CartViewContext'
import { CartPanel } from '../components/CartPanel'
import { ErrorMessage, LoadingMessage } from '../components/Feedback'
import { ItemsList } from '../components/ItemsList'
import { OrderConfirmation } from '../components/OrderConfirmation'
import { inputClass, labelClass, secondaryButton } from '../components/ui'
import { useTemples } from '../hooks/queries'

export function OrderPage() {
  const temples = useTemples()
  const { templeId, selectTemple, lines } = useCart()
  const { isDesktop, isOverlay, closeCart } = useCartView()
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null)
  const templeSelectId = useId()

  // When the cart opens full screen, start with focus inside it.
  useEffect(() => {
    if (isOverlay) closeButtonRef.current?.focus()
  }, [isOverlay])

  function handleTempleChange(nextId: string) {
    if (!nextId || nextId === templeId) return
    if (lines.length > 0 && !window.confirm('Changing the temple will empty your cart. Continue?')) {
      return
    }
    setPlacedOrder(null)
    selectTemple(nextId)
  }

  // Ignore a saved temple that no longer exists.
  const activeTempleId =
    templeId && temples.data?.some((t) => t.id === templeId) ? templeId : null

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-slate-900">Order prasadam</h1>

      {temples.isPending && <LoadingMessage>Loading temples…</LoadingMessage>}
      {temples.isError && (
        <ErrorMessage
          message="We could not load the temples."
          onRetry={() => void temples.refetch()}
          retrying={temples.isFetching}
        />
      )}

      {temples.data && (
        <div inert={isOverlay} className="mb-6 max-w-md">
          <label htmlFor={templeSelectId} className={labelClass}>
            Temple
          </label>
          <select
            id={templeSelectId}
            value={activeTempleId ?? ''}
            onChange={(e) => handleTempleChange(e.target.value)}
            className={inputClass}
          >
            <option value="">Select a temple</option>
            {temples.data.map((temple) => (
              <option key={temple.id} value={temple.id}>
                {temple.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {temples.data && !activeTempleId && (
        <p className="text-slate-700">Select a temple to see its prasadam.</p>
      )}

      {activeTempleId && (
        <>
          <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
            <section inert={isOverlay} aria-labelledby="items-heading" className="min-w-0">
              <h2 id="items-heading" className="mb-3 text-xl font-bold text-slate-900">
                Prasadam items
              </h2>
              <ItemsList key={activeTempleId} templeId={activeTempleId} />
            </section>

            <div
              {...(isOverlay && { role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'cart-heading' })}
              className={isOverlay ? 'fixed inset-0 z-40 overflow-y-auto bg-orange-50 p-4' : isDesktop ? 'min-w-0' : 'hidden'}
            >
              {isOverlay && (
                <div className="mb-3 flex justify-end">
                  <button type="button" ref={closeButtonRef} onClick={closeCart} className={secondaryButton}>
                    Close cart
                  </button>
                </div>
              )}
              {placedOrder ? (
                <OrderConfirmation order={placedOrder} onDone={() => setPlacedOrder(null)} />
              ) : (
                <CartPanel templeId={activeTempleId} onPlaced={setPlacedOrder} />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
