import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { getOrders } from '../api'
import { chooseTemple, fillValidForm } from './helpers'
import { renderApp } from './utils'

describe('P4 - orders list', () => {
  it('filters by status, returns to page 1, and shows only matching orders', async () => {
    const user = userEvent.setup()
    renderApp('/orders?page=2', { staff: true })
    expect(await screen.findByText(/Page 2 of/)).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Status'), 'Cancelled')

    // Old results stay visible (dimmed) while the filtered ones load, so wait for them.
    await waitFor(() => {
      const items = screen.getAllByRole('listitem')
      expect(items.length).toBeGreaterThan(0)
      items.forEach((li) => expect(li).toHaveTextContent('Cancelled'))
    })
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument()
  })

  it('restores the filters and the page from the URL (a refresh keeps them)', async () => {
    renderApp('/orders?status=CONFIRMED&page=2', { staff: true })
    expect(await screen.findByText(/Page 2 of/)).toBeInTheDocument()
    expect(screen.getByLabelText('Status')).toHaveValue('CONFIRMED')
  })

  it('moves between pages', async () => {
    const user = userEvent.setup()
    renderApp('/orders', { staff: true })
    expect(await screen.findByText(/Page 1 of/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(await screen.findByText(/Page 2 of/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Previous' }))
    expect(await screen.findByText(/Page 1 of/)).toBeInTheDocument()
  })

  it('searches by phone number', async () => {
    const user = userEvent.setup()
    renderApp('/orders', { staff: true })
    const [first] = (await getOrders({ pageSize: 1 })).items
    await screen.findByText(first.orderNumber)

    await user.type(screen.getByLabelText('Search by phone number'), first.phone)
    await waitFor(() => expect(screen.getByText('1 order found')).toBeInTheDocument())
    expect(screen.getByText(first.orderNumber)).toBeInTheDocument()
  })

  it('cancels an order after confirmation without reloading', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderApp('/orders?status=CONFIRMED', { staff: true })

    const button = (await screen.findAllByRole('button', { name: /^Cancel order TDB-/ }))[0]
    const card = button.closest('li')!
    await user.click(button)

    await waitFor(() => expect(within(card).getByText('Cancelled')).toBeInTheDocument())
    expect(window.confirm).toHaveBeenCalled()
  })

  it('does not cancel when the user declines', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderApp('/orders?status=CONFIRMED', { staff: true })
    const button = (await screen.findAllByRole('button', { name: /^Cancel order TDB-/ }))[0]
    const card = button.closest('li')!
    await user.click(button)
    expect(within(card).getByText('Confirmed')).toBeInTheDocument()
  })

  it('shows a newly placed order when staff open Orders from the confirmation', async () => {
    const user = userEvent.setup()
    renderApp('/', { staff: true })
    await chooseTemple(user)
    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: 'Place order' }))
    await screen.findByRole('heading', { name: 'Order placed' })

    await user.click(screen.getByRole('link', { name: 'View in Orders' }))
    expect(await screen.findByText('Anil Nair')).toBeInTheDocument()
    expect(screen.getByText('1 order found')).toBeInTheDocument()
  })

  it('does not show the "View in Orders" link to the public', async () => {
    const user = userEvent.setup()
    renderApp()
    await chooseTemple(user)
    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: 'Place order' }))
    await screen.findByRole('heading', { name: 'Order placed' })
    expect(screen.queryByRole('link', { name: 'View in Orders' })).not.toBeInTheDocument()
  })
})
