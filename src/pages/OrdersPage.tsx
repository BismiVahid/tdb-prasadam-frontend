import { useEffect, useId, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { OrderStatus } from '../api'
import { EmptyMessage, ErrorMessage, LoadingMessage } from '../components/Feedback'
import { OrderCard } from '../components/OrderCard'
import { inputClass, labelClass, secondaryButton } from '../components/ui'
import { useOrders, useTemples } from '../hooks/queries'

const PAGE_SIZE = 10

function parseStatus(value: string | null): OrderStatus | undefined {
  return value === 'CONFIRMED' || value === 'CANCELLED' ? value : undefined
}

function parsePage(value: string | null): number {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 ? page : 1
}

export function OrdersPage() {
  // The filters and the page live in the URL, so a refresh (or a shared link) keeps them.
  const [params, setParams] = useSearchParams()
  const templeId = params.get('temple') ?? ''
  const date = params.get('date') ?? ''
  const status = parseStatus(params.get('status'))
  const phone = params.get('phone') ?? ''
  const page = parsePage(params.get('page'))

  const ids = { temple: useId(), date: useId(), status: useId(), phone: useId() }
  const temples = useTemples()

  const orders = useOrders({
    templeId: templeId || undefined,
    date: date || undefined,
    status,
    phone: phone || undefined,
    page,
    pageSize: PAGE_SIZE,
  })

  function update(changes: Record<string, string>, { push = false } = {}) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value)
          else next.delete(key)
        }
        // Any filter change goes back to page 1.
        if (!('page' in changes)) next.delete('page')
        return next
      },
      { replace: !push },
    )
  }

  // Phone search: type freely, update the URL (and the query) after a short pause.
  const [phoneInput, setPhoneInput] = useState(phone)
  useEffect(() => {
    if (phoneInput === phone) return
    const timer = setTimeout(() => update({ phone: phoneInput }), 300)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneInput, phone])

  const total = orders.data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  // If the saved page no longer exists (e.g. after cancelling filtered orders), go to the last one.
  useEffect(() => {
    if (orders.data && !orders.isPlaceholderData && page > totalPages) {
      update({ page: String(totalPages) })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders.data, orders.isPlaceholderData, page, totalPages])

  const hasFilters = Boolean(templeId || date || status || phone)

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-slate-900">Orders</h1>

      <form
        onSubmit={(e) => e.preventDefault()}
        aria-label="Filter orders"
        className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div>
          <label htmlFor={ids.temple} className={labelClass}>
            Temple
          </label>
          <select
            id={ids.temple}
            value={templeId}
            onChange={(e) => update({ temple: e.target.value })}
            className={inputClass}
          >
            <option value="">All temples</option>
            {temples.data?.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={ids.date} className={labelClass}>
            Collection date
          </label>
          <input
            id={ids.date}
            type="date"
            value={date}
            onChange={(e) => update({ date: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={ids.status} className={labelClass}>
            Status
          </label>
          <select
            id={ids.status}
            value={status ?? ''}
            onChange={(e) => update({ status: e.target.value })}
            className={inputClass}
          >
            <option value="">All statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        <div>
          <label htmlFor={ids.phone} className={labelClass}>
            Search by phone number
          </label>
          <input
            id={ids.phone}
            type="search"
            inputMode="numeric"
            autoComplete="off"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, ''))}
            className={inputClass}
          />
        </div>

        {hasFilters && (
          <div className="sm:col-span-2 lg:col-span-4">
            <button
              type="button"
              className={secondaryButton}
              onClick={() => {
                setPhoneInput('')
                setParams({}, { replace: true })
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </form>

      {orders.isPending && <LoadingMessage>Loading orders…</LoadingMessage>}

      {orders.isError && (
        <ErrorMessage
          message="We could not load the orders."
          onRetry={() => void orders.refetch()}
          retrying={orders.isFetching}
        />
      )}

      {orders.data && (
        <>
          <p aria-live="polite" className="mb-3 text-slate-700">
            {total === 0
              ? 'No orders found.'
              : `${total} ${total === 1 ? 'order' : 'orders'} found`}
          </p>

          {orders.data.items.length === 0 ? (
            total === 0 && <EmptyMessage>No orders match these filters.</EmptyMessage>
          ) : (
            <ul
              aria-busy={orders.isPlaceholderData}
              className={`grid gap-3 md:grid-cols-2 ${orders.isPlaceholderData ? 'opacity-60' : ''}`}
            >
              {orders.data.items.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </ul>
          )}

          {totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                className={secondaryButton}
                disabled={page <= 1}
                onClick={() => update({ page: String(page - 1) }, { push: true })}
              >
                Previous
              </button>
              <span className="text-slate-900">
                Page {Math.min(page, totalPages)} of {totalPages}
              </span>
              <button
                type="button"
                className={secondaryButton}
                disabled={page >= totalPages}
                onClick={() => update({ page: String(page + 1) }, { push: true })}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  )
}
