import { describe, expect, it } from 'vitest'
import type { PrasadamItem } from '../api'
import { cartReducer, cartTotal, emptyCart, MAX_QUANTITY } from './cartReducer'

const aravana: PrasadamItem = { id: 'a', templeId: 't', name: 'Aravana', price: 100, active: true }
const appam: PrasadamItem = { id: 'b', templeId: 't', name: 'Appam', price: 50, active: true }

describe('cartReducer', () => {
  it('totals 2 Aravana at 100 and 1 Appam at 50 as 250', () => {
    let state = cartReducer(emptyCart, { type: 'selectTemple', templeId: 't' })
    state = cartReducer(state, { type: 'add', item: aravana })
    state = cartReducer(state, { type: 'add', item: aravana })
    state = cartReducer(state, { type: 'add', item: appam })
    expect(cartTotal(state.lines)).toBe(250)
  })

  it('keeps quantity between 1 and the maximum, and removes lines', () => {
    let state = cartReducer(emptyCart, { type: 'add', item: aravana })
    state = cartReducer(state, { type: 'setQuantity', itemId: 'a', quantity: 0 })
    expect(state.lines[0].quantity).toBe(1)
    state = cartReducer(state, { type: 'setQuantity', itemId: 'a', quantity: 500 })
    expect(state.lines[0].quantity).toBe(MAX_QUANTITY)
    state = cartReducer(state, { type: 'remove', itemId: 'a' })
    expect(state.lines).toEqual([])
  })

  it('empties the cart when the temple changes', () => {
    let state = cartReducer({ templeId: 't', lines: [] }, { type: 'add', item: aravana })
    state = cartReducer(state, { type: 'selectTemple', templeId: 'other' })
    expect(state).toEqual({ templeId: 'other', lines: [] })
  })
})
