import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { configureMockApi, getOrders } from '../api'
import { chooseTemple, fillValidForm } from './helpers'
import { renderApp } from './utils'

describe('P3 - order confirmation', () => {
  it('places one order on a double click, shows the confirmation and empties the cart', async () => {
    const user = userEvent.setup()
    renderApp()
    await chooseTemple(user)
    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await fillValidForm(user)
    const before = (await getOrders({ pageSize: 1 })).total

    await user.dblClick(screen.getByRole('button', { name: 'Place order' }))

    const heading = await screen.findByRole('heading', { name: 'Order placed' })
    expect(heading).toHaveFocus()
    const confirmation = heading.closest('section')!
    expect(within(confirmation).getByText(`TDB-${String(before + 1).padStart(6, '0')}`)).toBeInTheDocument()
    expect(within(confirmation).getByText('Counter A - Main Gate')).toBeInTheDocument()
    expect(within(confirmation).getByText('₹100')).toBeInTheDocument()
    expect((await getOrders({ pageSize: 1 })).total).toBe(before + 1)

    await user.click(screen.getByRole('button', { name: 'Order more prasadam' }))
    expect(screen.getByText(/Your cart is empty/)).toBeInTheDocument()
  })

  it('keeps the cart and form after a failure and succeeds on retry', async () => {
    const user = userEvent.setup()
    renderApp()
    await chooseTemple(user)
    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await fillValidForm(user)
    const before = (await getOrders({ pageSize: 1 })).total

    configureMockApi({ failureRate: 1 })
    await user.click(screen.getByRole('button', { name: 'Place order' }))
    expect(await screen.findByText(/Your cart and details are safe/)).toBeInTheDocument()
    expect(screen.getByLabelText('Devotee name')).toHaveValue('Anil Nair')
    expect(screen.getByLabelText('Phone number')).toHaveValue('9847012345')
    expect(screen.getByText('Total:').parentElement).toHaveTextContent('₹100')

    configureMockApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: 'Order placed' })).toBeInTheDocument()
    expect((await getOrders({ pageSize: 1 })).total).toBe(before + 1)
  })

  it('does not send an invalid form', async () => {
    const user = userEvent.setup()
    renderApp()
    await chooseTemple(user)
    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    const before = (await getOrders({ pageSize: 1 })).total

    await user.click(screen.getByRole('button', { name: 'Place order' }))

    expect(screen.queryByRole('heading', { name: 'Order placed' })).not.toBeInTheDocument()
    expect((await getOrders({ pageSize: 1 })).total).toBe(before)
  })
})
