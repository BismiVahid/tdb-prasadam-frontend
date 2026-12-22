import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cancelOrder, type Order, type Page } from '../api'
import { formatDate, formatINR } from '../lib/format'
import { dangerButton } from './ui'

export function OrderCard({ order }: { order: Order }) {
  const queryClient = useQueryClient()

  const cancel = useMutation({
    mutationFn: () => cancelOrder(order.id),
    onSuccess: (updated) => {
      // Show "Cancelled" straight away in every cached page...
      queryClient.setQueriesData<Page<Order>>({ queryKey: ['orders'] }, (old) =>
        old && { ...old, items: old.items.map((o) => (o.id === updated.id ? updated : o)) },
      )
      // ...then refetch so status filters and counts are correct.
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })

  function handleCancel() {
    if (window.confirm(`Cancel order ${order.orderNumber} for ${order.devoteeName}?`)) {
      cancel.mutate()
    }
  }

  const cancelled = order.status === 'CANCELLED'

  return (
    <li className="rounded-xl border border-orange-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold text-slate-900">{order.orderNumber}</h3>
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${
            cancelled ? 'bg-red-100 text-red-900' : 'bg-green-100 text-green-900'
          }`}
        >
          {cancelled ? 'Cancelled' : 'Confirmed'}
        </span>
      </div>

      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-slate-900">
        <dt className="font-semibold">Collection date</dt>
        <dd>{formatDate(order.collectionDate)}</dd>
        <dt className="font-semibold">Devotee</dt>
        <dd className="break-words">{order.devoteeName}</dd>
        <dt className="font-semibold">Phone</dt>
        <dd>{order.phone}</dd>
        <dt className="font-semibold">Items</dt>
        <dd className="break-words">{order.lines.map((l) => `${l.quantity} × ${l.name}`).join(', ')}</dd>
        <dt className="font-semibold">Total</dt>
        <dd>{formatINR(order.total)}</dd>
      </dl>

      {cancel.isError && (
        <p role="alert" className="mt-2 font-medium text-red-800">
          Could not cancel this order. Please try again.
        </p>
      )}

      {!cancelled && (
        <button
          type="button"
          onClick={handleCancel}
          disabled={cancel.isPending}
          aria-label={`Cancel order ${order.orderNumber}`}
          className={`${dangerButton} mt-3`}
        >
          {cancel.isPending ? 'Cancelling…' : 'Cancel order'}
        </button>
      )}
    </li>
  )
}
