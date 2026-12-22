import { useId, useState } from 'react'
import { useItems } from '../hooks/queries'
import { useCart } from '../cart/CartContext'
import { formatINR } from '../lib/format'
import { EmptyMessage, ErrorMessage, LoadingMessage } from './Feedback'
import { inputClass, labelClass, primaryButton } from './ui'

export function ItemsList({ templeId }: { templeId: string }) {
  const { data, isPending, isError, isFetching, refetch } = useItems(templeId)
  const { addItem, lines } = useCart()
  const [search, setSearch] = useState('')
  const searchId = useId()

  const query = search.trim().toLowerCase()
  // Inactive items are never offered for ordering.
  const visible = (data ?? [])
    .filter((item) => item.active)
    .filter((item) => item.name.toLowerCase().includes(query))

  return (
    <div>
      <label htmlFor={searchId} className={labelClass}>
        Search prasadam
      </label>
      <input
        id={searchId}
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="e.g. Aravana"
        autoComplete="off"
        className={`${inputClass} mb-4`}
      />

      {isPending && <LoadingMessage>Loading prasadam items…</LoadingMessage>}

      {isError && (
        <ErrorMessage
          message="We could not load the prasadam items."
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      )}

      {data && visible.length === 0 && (
        <EmptyMessage>
          {query ? `No prasadam matches "${search.trim()}".` : 'No prasadam is available at this temple.'}
        </EmptyMessage>
      )}

      {visible.length > 0 && (
        <ul className="grid gap-3">
          {visible.map((item) => {
            const inCart = lines.find((l) => l.itemId === item.id)?.quantity ?? 0
            return (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-xl border border-orange-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md"
              >
                <img src="/prasadam.svg" alt="" width="48" height="48" className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold text-slate-900">{item.name}</p>
                  <p className="text-slate-700">
                    {formatINR(item.price)}
                    {inCart > 0 && <span className="ml-2 text-sm">· {inCart} in cart</span>}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => addItem(item)}
                  aria-label={`Add ${item.name} to cart`}
                  className={`${primaryButton} shrink-0`}
                >
                  Add
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
