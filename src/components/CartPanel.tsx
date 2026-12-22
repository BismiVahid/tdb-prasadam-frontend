import type { Order } from '../api'
import { useCart } from '../cart/CartContext'
import { lineTotal, MAX_QUANTITY } from '../cart/cartReducer'
import { formatINR } from '../lib/format'
import { OrderForm } from './OrderForm'
import { secondaryButton } from './ui'

export function CartPanel({ templeId, onPlaced }: { templeId: string; onPlaced: (order: Order) => void }) {
  const { lines, total, setQuantity, removeItem } = useCart()

  return (
    <section id="cart" aria-labelledby="cart-heading" className="rounded-xl border border-orange-200 bg-orange-50 p-4 shadow-sm lg:sticky lg:top-4">
      <h2 id="cart-heading" tabIndex={-1} className="mb-3 text-xl font-bold text-slate-900 outline-none">
        Your cart
      </h2>

      {lines.length === 0 ? (
        <p className="text-slate-700">Your cart is empty. Add prasadam from the list.</p>
      ) : (
        <>
          <ul className="divide-y divide-slate-200">
            {lines.map((line) => (
              <li key={line.itemId} className="py-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 break-words font-semibold text-slate-900">{line.name}</p>
                  <p className="shrink-0 font-semibold text-slate-900">{formatINR(lineTotal(line))}</p>
                </div>
                <p className="text-sm text-slate-700">{formatINR(line.unitPrice)} each</p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className={`${secondaryButton} w-11 px-0`}
                    aria-label={`Decrease quantity of ${line.name}`}
                    disabled={line.quantity <= 1}
                    onClick={() => setQuantity(line.itemId, line.quantity - 1)}
                  >
                    −
                  </button>
                  <span className="min-w-8 text-center text-lg font-semibold text-slate-900">
                    <span className="sr-only">Quantity of {line.name}: </span>
                    {line.quantity}
                  </span>
                  <button
                    type="button"
                    className={`${secondaryButton} w-11 px-0`}
                    aria-label={`Increase quantity of ${line.name}`}
                    disabled={line.quantity >= MAX_QUANTITY}
                    onClick={() => setQuantity(line.itemId, line.quantity + 1)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="ml-auto min-h-11 rounded-md px-2 text-base font-medium text-red-800 underline hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                    aria-label={`Remove ${line.name} from cart`}
                    onClick={() => removeItem(line.itemId)}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <p aria-live="polite" className="mt-3 flex justify-between border-t border-slate-300 pt-3 text-lg font-bold text-slate-900">
            <span>Total:</span>
            <span>{formatINR(total)}</span>
          </p>

          <OrderForm templeId={templeId} onPlaced={onPlaced} />
        </>
      )}
    </section>
  )
}
