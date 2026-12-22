import { describe, expect, it } from 'vitest'
import { addDaysISO, todayISO } from './date'
import { validateOrderForm } from './orderForm'

const valid = {
  devoteeName: 'Anil Nair',
  phone: '9847012345',
  counterId: 'c1',
  collectionDate: addDaysISO(2),
}

describe('validateOrderForm', () => {
  it('accepts valid values', () => {
    expect(validateOrderForm(valid)).toEqual({})
  })

  it('reports each invalid field', () => {
    const errors = validateOrderForm({ devoteeName: '', phone: '123', counterId: '', collectionDate: '' })
    expect(Object.keys(errors).sort()).toEqual(['collectionDate', 'counterId', 'devoteeName', 'phone'])
  })

  it('rejects yesterday but allows today', () => {
    expect(validateOrderForm({ ...valid, collectionDate: addDaysISO(-1) }).collectionDate).toMatch(/past/)
    expect(validateOrderForm({ ...valid, collectionDate: todayISO() }).collectionDate).toBeUndefined()
  })

  it('ignores spaces in the phone number', () => {
    expect(validateOrderForm({ ...valid, phone: '98470 12345' }).phone).toBeUndefined()
  })
})
