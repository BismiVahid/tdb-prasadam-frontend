import { addDaysISO } from '../lib/date'
import type { Counter, Order, OrderLine, PrasadamItem, Temple } from './types'

export interface Database {
  temples: Temple[]
  items: PrasadamItem[]
  counters: Counter[]
  orders: Order[]
}

export const ORDER_NUMBER_PREFIX = 'TDB-'

export function formatOrderNumber(sequence: number): string {
  return `${ORDER_NUMBER_PREFIX}${String(sequence).padStart(6, '0')}`
}

/** Small deterministic PRNG (mulberry32) so seed data is the same every run. */
function createRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const TEMPLES: Temple[] = [
  { id: 'sabarimala', name: 'Sabarimala Sree Dharmasastha Temple', location: 'Pathanamthitta' },
  { id: 'padmanabhaswamy', name: 'Sree Padmanabhaswamy Temple', location: 'Thiruvananthapuram' },
]

// [name, price in rupees, active]
type ItemSeed = [string, number, boolean]

const ITEM_SEEDS: Record<string, ItemSeed[]> = {
  sabarimala: [
    ['Aravana', 100, true],
    ['Appam', 50, true],
    ['Unniyappam', 60, true],
    ['Neyyabhishekam', 150, true],
    ['Vellanaivedyam', 40, true],
    ['Pushpanjali', 30, true],
    ['Archana Prasadam', 25, true],
    ['Adiyanthira Ghee', 200, true],
    ['Sarkara Payasam', 80, false],
    ['Panchamritham', 70, false],
  ],
  padmanabhaswamy: [
    ['Payasam', 80, true],
    ['Appam', 45, true],
    ['Aravana', 110, true],
    ['Ela Ada', 35, true],
    ['Pal Payasam', 90, true],
    ['Pazhaya Panchamritham', 60, true],
    ['Chandanam Prasadam', 20, true],
    ['Thulasi Prasadam', 15, true],
    ['Vada Mala', 120, false],
  ],
}

const COUNTER_NAMES = ['Counter A - Main Gate', 'Counter B - East Hall', 'Counter C - Annex']
const COUNTERS_PER_TEMPLE: Record<string, number> = {
  sabarimala: 3,
  padmanabhaswamy: 2,
}

const FIRST_NAMES = ['Anil', 'Bindu', 'Chandran', 'Deepa', 'Gopakumar', 'Haritha', 'Indira', 'Jayan', 'Lakshmi', 'Manoj']
const LAST_NAMES = ['Nair', 'Pillai', 'Menon', 'Kurup', 'Varma', 'Iyer']
const PHONE_PREFIXES = ['98470', '94460', '90480', '85900', '77360']

const ORDER_COUNT = 50

export function createSeedDatabase(): Database {
  const items: PrasadamItem[] = []
  for (const temple of TEMPLES) {
    ITEM_SEEDS[temple.id].forEach(([name, price, active], index) => {
      items.push({ id: `${temple.id}-item-${index + 1}`, templeId: temple.id, name, price, active })
    })
  }

  const counters: Counter[] = []
  for (const temple of TEMPLES) {
    for (let i = 0; i < COUNTERS_PER_TEMPLE[temple.id]; i++) {
      counters.push({ id: `${temple.id}-counter-${i + 1}`, templeId: temple.id, name: COUNTER_NAMES[i] })
    }
  }

  const random = createRandom(2026)
  const pick = <T>(list: T[]): T => list[Math.floor(random() * list.length)]

  const orders: Order[] = []
  for (let n = 1; n <= ORDER_COUNT; n++) {
    const temple = pick(TEMPLES)
    const templeItems = items.filter((item) => item.templeId === temple.id && item.active)
    const counter = pick(counters.filter((c) => c.templeId === temple.id))

    const lineCount = 1 + Math.floor(random() * 3)
    const chosen = new Set<PrasadamItem>()
    while (chosen.size < lineCount) chosen.add(pick(templeItems))
    const lines: OrderLine[] = [...chosen].map((item) => ({
      itemId: item.id,
      name: item.name,
      unitPrice: item.price,
      quantity: 1 + Math.floor(random() * 4),
    }))

    // Collection dates spread from 5 days ago to 9 days ahead.
    const dayOffset = Math.floor(random() * 15) - 5
    const phone = `${pick(PHONE_PREFIXES)}${String(Math.floor(random() * 100000)).padStart(5, '0')}`

    orders.push({
      id: `order-${n}`,
      orderNumber: formatOrderNumber(n),
      templeId: temple.id,
      devoteeName: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
      phone,
      counterId: counter.id,
      counterName: counter.name,
      collectionDate: addDaysISO(dayOffset),
      lines,
      total: lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
      status: random() < 0.2 ? 'CANCELLED' : 'CONFIRMED',
      createdAt: new Date(Date.now() - (ORDER_COUNT - n) * 3_600_000).toISOString(),
    })
  }

  return { temples: TEMPLES.map((t) => ({ ...t })), items, counters, orders }
}
