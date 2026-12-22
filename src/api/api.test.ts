import { describe, expect, it } from 'vitest'
import { addDaysISO } from '../lib/date'
import {
  ApiError,
  cancelOrder,
  configureMockApi,
  createOrder,
  getCounters,
  getItems,
  getOrders,
  getTemples,
  type CreateOrderRequest,
} from '.'

async function validRequest(): Promise<CreateOrderRequest> {
  const items = await getItems('sabarimala')
  const counters = await getCounters('sabarimala')
  return {
    templeId: 'sabarimala',
    devoteeName: 'Test Devotee',
    phone: '9847012345',
    counterId: counters[0].id,
    collectionDate: addDaysISO(1),
    lines: [{ itemId: items.find((i) => i.active)!.id, quantity: 2 }],
  }
}

describe('mock API', () => {
  it('is seeded with temples, 8-10 items, counters and about 50 orders', async () => {
    const temples = await getTemples()
    expect(temples.length).toBeGreaterThanOrEqual(2)
    for (const temple of temples) {
      const items = await getItems(temple.id)
      expect(items.length).toBeGreaterThanOrEqual(8)
      expect(items.length).toBeLessThanOrEqual(10)
      expect((await getCounters(temple.id)).length).toBeGreaterThanOrEqual(2)
    }
    expect((await getOrders({ pageSize: 100 })).total).toBe(50)
  })

  it('fails calls at the configured rate', async () => {
    configureMockApi({ failureRate: 1 })
    await expect(getTemples()).rejects.toMatchObject({ code: 'NETWORK' })
  })

  it('creates an order and computes the total on the server', async () => {
    const request = await validRequest()
    const order = await createOrder(request)
    expect(order.status).toBe('CONFIRMED')
    expect(order.total).toBe(order.lines[0].unitPrice * 2)
  })

  it('rejects past dates, bad phones and inactive items', async () => {
    const request = await validRequest()
    await expect(createOrder({ ...request, collectionDate: addDaysISO(-1) })).rejects.toBeInstanceOf(ApiError)
    await expect(createOrder({ ...request, phone: '12345' })).rejects.toBeInstanceOf(ApiError)
    const inactive = (await getItems('sabarimala')).find((i) => !i.active)!
    await expect(
      createOrder({ ...request, lines: [{ itemId: inactive.id, quantity: 1 }] }),
    ).rejects.toBeInstanceOf(ApiError)
  })

  it('filters by status and paginates', async () => {
    const cancelled = await getOrders({ status: 'CANCELLED', pageSize: 100 })
    expect(cancelled.items.every((o) => o.status === 'CANCELLED')).toBe(true)

    const first = await getOrders({ page: 1, pageSize: 10 })
    const second = await getOrders({ page: 2, pageSize: 10 })
    expect(first.items).toHaveLength(10)
    expect(second.items[0].id).not.toBe(first.items[0].id)
  })

  it('searches by phone and cancels an order', async () => {
    const [order] = (await getOrders({ status: 'CONFIRMED' })).items
    const found = await getOrders({ phone: order.phone.slice(2, 8), pageSize: 100 })
    expect(found.items.some((o) => o.id === order.id)).toBe(true)

    expect((await cancelOrder(order.id)).status).toBe('CANCELLED')
  })
})
