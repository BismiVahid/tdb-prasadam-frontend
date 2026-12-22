import { useId, useState } from 'react'
import type { Order } from '../api'
import { useCart } from '../cart/CartContext'
import { CartPanel } from '../components/CartPanel'
import { ErrorMessage, LoadingMessage } from '../components/Feedback'
import { ItemsList } from '../components/ItemsList'
import { OrderConfirmation } from '../components/OrderConfirmation'
import { inputClass, labelClass } from '../components/ui'
import { useTemples } from '../hooks/queries'
import { formatINR } from '../lib/format'

export function OrderPage() {
  const temples = useTemples()
  const { templeId, selectTemple, lines, count, total } = useCart()
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null)
  const templeSelectId = useId()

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
        <div className="mb-6 max-w-md">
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
          {count > 0 && !placedOrder && (
            <a
              href="#cart"
              className="mb-4 block rounded-md bg-slate-900 p-3 text-center font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 lg:hidden"
            >
              Go to cart: {count} {count === 1 ? 'item' : 'items'}, {formatINR(total)}
            </a>
          )}

          <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
            <section aria-labelledby="items-heading" className="min-w-0">
              <h2 id="items-heading" className="mb-3 text-xl font-bold text-slate-900">
                Prasadam items
              </h2>
              <ItemsList key={activeTempleId} templeId={activeTempleId} />
            </section>

            <div className="min-w-0">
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
