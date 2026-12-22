export type OrderStatus = 'CONFIRMED' | 'CANCELLED'

export interface Temple {
  id: string
  name: string
  location: string
}

export interface PrasadamItem {
  id: string
  templeId: string
  name: string
  /** Price per unit in whole Indian rupees. */
  price: number
  active: boolean
}

export interface Counter {
  id: string
  templeId: string
  name: string
}

/** A line of a placed order. Name and price are copied at order time. */
export interface OrderLine {
  itemId: string
  name: string
  unitPrice: number
  quantity: number
}

export interface Order {
  id: string
  /** Human readable number shown to the devotee, e.g. TDB-000051. */
  orderNumber: string
  templeId: string
  devoteeName: string
  phone: string
  counterId: string
  counterName: string
  /** Local calendar date, YYYY-MM-DD. */
  collectionDate: string
  lines: OrderLine[]
  /** Sum of unitPrice * quantity in whole rupees, computed by the API. */
  total: number
  status: OrderStatus
  /** ISO timestamp. */
  createdAt: string
}

export interface CreateOrderRequest {
  templeId: string
  devoteeName: string
  phone: string
  counterId: string
  collectionDate: string
  lines: { itemId: string; quantity: number }[]
}

export interface OrdersQuery {
  templeId?: string
  /** Collection date, YYYY-MM-DD. */
  date?: string
  status?: OrderStatus
  /** Matches phone numbers that contain this text. */
  phone?: string
  /** 1-based. Defaults to 1. */
  page?: number
  /** Defaults to 10. */
  pageSize?: number
}

export interface Page<T> {
  items: T[]
  /** Total matches across all pages. */
  total: number
  page: number
  pageSize: number
}
