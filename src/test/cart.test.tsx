import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { addDaysISO } from '../lib/date'
import { chooseTemple } from './helpers'
import { renderApp } from './utils'

describe('P2 - cart', () => {
  it('totals 2 Aravana and 1 Appam as ₹250 and keeps the cart after a refresh', async () => {
    const user = userEvent.setup()
    const first = renderApp()
    await chooseTemple(user)

    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await user.click(screen.getByRole('button', { name: 'Add Appam to cart' }))
    expect(screen.getByText('Total:').parentElement).toHaveTextContent('₹250')

    first.unmount() // "refresh"
    renderApp()
    const cart = await screen.findByRole('region', { name: 'Your cart' })
    expect(within(cart).getByText('Total:').parentElement).toHaveTextContent('₹250')
  })

  it('changes quantity and removes lines', async () => {
    const user = userEvent.setup()
    renderApp()
    await chooseTemple(user)
    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Aravana' }))
    expect(screen.getByText('Total:').parentElement).toHaveTextContent('₹200')
    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Aravana' }))
    expect(screen.getByText('Total:').parentElement).toHaveTextContent('₹100')
    await user.click(screen.getByRole('button', { name: 'Remove Aravana from cart' }))
    expect(screen.getByText(/Your cart is empty/)).toBeInTheDocument()
  })
})

describe('P2 - order form', () => {
  it('shows a message next to each invalid field', async () => {
    const user = userEvent.setup()
    renderApp()
    await chooseTemple(user)
    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await screen.findByLabelText('Collection counter')
    await user.click(screen.getByRole('button', { name: 'Place order' }))

    expect(screen.getByLabelText('Devotee name')).toHaveAccessibleDescription(/Enter the devotee name/)
    expect(screen.getByLabelText('Phone number')).toHaveAccessibleDescription(/10-digit mobile number/)
    expect(screen.getByLabelText('Collection counter')).toHaveAccessibleDescription(/Select a collection counter/)
    expect(screen.getByLabelText('Collection date')).toHaveAccessibleDescription(/Select the collection date/)
    expect(screen.getByLabelText('Devotee name')).toHaveFocus()
  })

  it('rejects a collection date in the past', async () => {
    const user = userEvent.setup()
    renderApp()
    await chooseTemple(user)
    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await screen.findByLabelText('Collection counter')
    await user.click(screen.getByRole('button', { name: 'Place order' }))

    fireEvent.change(screen.getByLabelText('Collection date'), { target: { value: addDaysISO(-1) } })
    expect(screen.getByLabelText('Collection date')).toHaveAccessibleDescription(/cannot be in the past/)
  })
})
