import { isPastDate } from '../lib/date'
import { isValidPhone } from '../lib/validation'
import { ApiError, simulate } from './client'
import { createSeedDatabase, formatOrderNumber, type Database } from './seed'
import type {
  Counter,
  CreateOrderRequest,
  Order,
  OrderLine,
  OrdersQuery,
  Page,
  PrasadamItem,
  Temple,
} from './types'

export { ApiError, configureMockApi, resetMockApiConfig } from './client'
export type { ApiErrorCode, MockApiConfig } from './client'
export * from './types'

const DEFAULT_PAGE_SIZE = 10

let db: Database = createSeedDatabase()

/** Restores the seed data. Used by tests. */
export function resetMockApi(): void {
  db = createSeedDatabase()
}

// Responses are copies, so UI code can never mutate the "server" by accident.
const copy = <T>(value: T): T => structuredClone(value)

function assertTempleExists(templeId: string): void {
  if (!db.temples.some((t) => t.id === templeId)) {
    throw new ApiError('NOT_FOUND', `Temple "${templeId}" was not found.`)
  }
}

export function getTemples(): Promise<Temple[]> {
  return simulate(() => copy(db.temples))
}

/** All items of a temple, including inactive ones (see the `active` flag). */
export function getItems(templeId: string): Promise<PrasadamItem[]> {
  return simulate(() => {
    assertTempleExists(templeId)
    return copy(db.items.filter((item) => item.templeId === templeId))
  })
}

export function getCounters(templeId: string): Promise<Counter[]> {
  return simulate(() => {
    assertTempleExists(templeId)
    return copy(db.counters.filter((counter) => counter.templeId === templeId))
  })
}

export function createOrder(request: CreateOrderRequest): Promise<Order> {
  return simulate(() => {
    assertTempleExists(request.templeId)

    if (!request.devoteeName.trim()) {
      throw new ApiError('VALIDATION', 'Devotee name is required.')
    }
    if (!isValidPhone(request.phone)) {
      throw new ApiError('VALIDATION', 'Phone number is not valid.')
    }
    if (isPastDate(request.collectionDate)) {
      throw new ApiError('VALIDATION', 'Collection date cannot be in the past.')
    }
    const counter = db.counters.find(
      (c) => c.id === request.counterId && c.templeId === request.templeId,
    )
    if (!counter) {
      throw new ApiError('VALIDATION', 'Unknown collection counter for this temple.')
    }
    if (request.lines.length === 0) {
      throw new ApiError('VALIDATION', 'An order needs at least one item.')
    }

    // Name and price come from the server's catalogue, never from the client.
    const lines: OrderLine[] = request.lines.map(({ itemId, quantity }) => {
      const item = db.items.find((i) => i.id === itemId && i.templeId === request.templeId)
      if (!item) {
        throw new ApiError('VALIDATION', `Item "${itemId}" does not belong to this temple.`)
      }
      if (!item.active) {
        throw new ApiError('VALIDATION', `${item.name} is not available for ordering.`)
      }
      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new ApiError('VALIDATION', `Quantity for ${item.name} must be a whole number of 1 or more.`)
      }
      return { itemId: item.id, name: item.name, unitPrice: item.price, quantity }
    })

    const order: Order = {
      id: `order-${db.orders.length + 1}`,
      orderNumber: formatOrderNumber(db.orders.length + 1),
      templeId: request.templeId,
      devoteeName: request.devoteeName.trim(),
      phone: request.phone,
      counterId: counter.id,
      counterName: counter.name,
      collectionDate: request.collectionDate,
      lines,
      total: lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
    }
    db.orders.push(order)
    return copy(order)
  })
}

/** Orders matching the filters, newest collection date first, one page at a time. */
export function getOrders(query: OrdersQuery = {}): Promise<Page<Order>> {
  return simulate(() => {
    const page = Math.max(1, Math.floor(query.page ?? 1))
    const pageSize = Math.max(1, Math.floor(query.pageSize ?? DEFAULT_PAGE_SIZE))
    const phone = query.phone?.trim()

    const matches = db.orders
      .filter((o) => !query.templeId || o.templeId === query.templeId)
      .filter((o) => !query.date || o.collectionDate === query.date)
      .filter((o) => !query.status || o.status === query.status)
      .filter((o) => !phone || o.phone.includes(phone))
      .sort(
        (a, b) =>
          b.collectionDate.localeCompare(a.collectionDate) ||
          b.orderNumber.localeCompare(a.orderNumber),
      )

    const start = (page - 1) * pageSize
    return {
      items: copy(matches.slice(start, start + pageSize)),
      total: matches.length,
      page,
      pageSize,
    }
  })
}

/** Cancels an order. Cancelling an already cancelled order is a no-op. */
export function cancelOrder(orderId: string): Promise<Order> {
  return simulate(() => {
    const order = db.orders.find((o) => o.id === orderId)
    if (!order) {
      throw new ApiError('NOT_FOUND', `Order "${orderId}" was not found.`)
    }
    order.status = 'CANCELLED'
    return copy(order)
  })
}
