import type { PrasadamItem } from '../api'

export const MAX_QUANTITY = 99

export interface CartLine {
  itemId: string
  name: string
  unitPrice: number
  quantity: number
}

export interface CartState {
  /** Temple the cart belongs to. A cart only ever holds one temple's items. */
  templeId: string | null
  lines: CartLine[]
}

export type CartAction =
  | { type: 'selectTemple'; templeId: string }
  | { type: 'add'; item: PrasadamItem }
  | { type: 'setQuantity'; itemId: string; quantity: number }
  | { type: 'remove'; itemId: string }
  | { type: 'clear' }

export const emptyCart: CartState = { templeId: null, lines: [] }

const clampQuantity = (quantity: number) =>
  Math.min(MAX_QUANTITY, Math.max(1, Math.floor(quantity)))

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'selectTemple':
      // Changing temple starts a fresh cart.
      return action.templeId === state.templeId
        ? state
        : { templeId: action.templeId, lines: [] }

    case 'add': {
      const { item } = action
      const existing = state.lines.find((l) => l.itemId === item.id)
      if (existing) {
        return {
          ...state,
          lines: state.lines.map((l) =>
            l.itemId === item.id ? { ...l, quantity: clampQuantity(l.quantity + 1) } : l,
          ),
        }
      }
      const line: CartLine = { itemId: item.id, name: item.name, unitPrice: item.price, quantity: 1 }
      return { ...state, lines: [...state.lines, line] }
    }

    case 'setQuantity':
      return {
        ...state,
        lines: state.lines.map((l) =>
          l.itemId === action.itemId ? { ...l, quantity: clampQuantity(action.quantity) } : l,
        ),
      }

    case 'remove':
      return { ...state, lines: state.lines.filter((l) => l.itemId !== action.itemId) }

    case 'clear':
      return { ...state, lines: [] }
  }
}

export const lineTotal = (line: CartLine) => line.unitPrice * line.quantity

export const cartTotal = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + lineTotal(line), 0)

export const cartCount = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + line.quantity, 0)
