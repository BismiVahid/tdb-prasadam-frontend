import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import type { Order } from '../api'
import { useStaffAuth } from '../auth/StaffAuthContext'
import { formatDate, formatINR } from '../lib/format'
import { primaryButton, secondaryButton } from './ui'

export function OrderConfirmation({ order, onDone }: { order: Order; onDone: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { isStaff } = useStaffAuth()

  // Move focus to the confirmation so keyboard and screen reader users land on it.
  useEffect(() => headingRef.current?.focus(), [])

  return (
    <section aria-labelledby="confirmation-heading" className="rounded-lg border border-green-800 bg-green-50 p-4">
      <h2
        id="confirmation-heading"
        ref={headingRef}
        tabIndex={-1}
        className="mb-3 text-xl font-bold text-green-900 outline-none"
      >
        Order placed
      </h2>

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-slate-900">
        <dt className="font-semibold">Order number</dt>
        <dd className="break-words">{order.orderNumber}</dd>
        <dt className="font-semibold">Collection counter</dt>
        <dd className="break-words">{order.counterName}</dd>
        <dt className="font-semibold">Collection date</dt>
        <dd>{formatDate(order.collectionDate)}</dd>
        <dt className="font-semibold">Total</dt>
        <dd>{formatINR(order.total)}</dd>
      </dl>

      <ul className="mt-3 list-disc pl-5 text-slate-900">
        {order.lines.map((line) => (
          <li key={line.itemId}>
            {line.quantity} × {line.name}
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={onDone} className={primaryButton}>
          Order more prasadam
        </button>
        {isStaff && (
          <Link to={`/orders?phone=${order.phone}`} className={secondaryButton}>
            View in Orders
          </Link>
        )}
      </div>
    </section>
  )
}
