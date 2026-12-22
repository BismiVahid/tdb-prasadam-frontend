import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import { describe, expect, it } from 'vitest'
import { addDaysISO } from '../lib/date'
import { chooseTemple, fillValidForm, useSmallScreen } from './helpers'
import { renderApp } from './utils'

/** Runs axe-core. Colour contrast needs a real browser, so it is checked separately (see the PR). */
async function violationsIn(container: HTMLElement) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } })
  return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)
}

describe('P5 - keyboard', () => {
  it('can be completed with the keyboard alone', async () => {
    const user = userEvent.setup()
    renderApp()

    // jsdom cannot simulate keyboard changes on a <select>, so those two values are
    // set directly. Everything else is typed, tabbed and activated with the keyboard.
    await chooseTemple(user)

    screen.getByLabelText('Search prasadam').focus()
    await user.tab() // first "Add" button
    expect(screen.getByRole('button', { name: 'Add Aravana to cart' })).toHaveFocus()
    await user.keyboard('{Enter}')

    await screen.findByLabelText('Devotee name')
    // Tab through the remaining items and the cart controls until the form is reached.
    for (let i = 0; i < 40 && document.activeElement !== screen.getByLabelText('Devotee name'); i++) {
      await user.tab()
    }
    expect(screen.getByLabelText('Devotee name')).toHaveFocus()
    await user.keyboard('Anil Nair')
    await user.tab()
    await user.keyboard('9847012345')
    await user.tab()
    await user.selectOptions(
      screen.getByLabelText('Collection counter'),
      within(screen.getByLabelText('Collection counter')).getByRole('option', { name: /Counter A/ }),
    )
    await user.tab()
    await user.keyboard(addDaysISO(2)) // typing into the date field
    await user.tab()
    expect(screen.getByRole('button', { name: 'Place order' })).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(await screen.findByRole('heading', { name: 'Order placed' })).toBeInTheDocument()
  })

  it('has a skip link that targets the main content', () => {
    renderApp()
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute('href', '#main')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main')
  })
})

describe('P5 - cart icon', () => {
  it('shows the number of items and updates as items are added', async () => {
    const user = userEvent.setup()
    renderApp()
    expect(screen.getByRole('button', { name: 'Cart, empty' })).toBeInTheDocument()

    await chooseTemple(user)
    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await user.click(screen.getByRole('button', { name: 'Add Appam to cart' }))
    await user.click(screen.getByRole('button', { name: 'Add Appam to cart' }))
    expect(screen.getByRole('button', { name: 'Cart, 3 items' })).toBeInTheDocument()
    expect(screen.getByText('3 items in cart')).toBeInTheDocument()
  })

  it('moves focus to the cart on a large screen', async () => {
    const user = userEvent.setup()
    renderApp()
    await chooseTemple(user)
    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await user.click(screen.getByRole('button', { name: 'Cart, 1 item' }))
    expect(screen.getByRole('heading', { name: 'Your cart' })).toHaveFocus()
  })

  it('opens the cart full screen on a phone, closes with Escape and returns focus to the icon', async () => {
    useSmallScreen()
    const user = userEvent.setup()
    renderApp()
    await chooseTemple(user)
    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument() // hidden until the icon is tapped

    await user.click(screen.getByRole('button', { name: 'Cart, 1 item' }))
    const dialog = await screen.findByRole('dialog', { name: 'Your cart' })
    expect(within(dialog).getByText('Aravana')).toBeInTheDocument()
    expect(within(dialog).getByText('Total:').parentElement).toHaveTextContent('₹100')
    expect(screen.getByRole('button', { name: 'Close cart' })).toHaveFocus()

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Cart, 1 item' })).toHaveFocus()
  })

  it('can place an order from the phone cart', async () => {
    useSmallScreen()
    const user = userEvent.setup()
    renderApp()
    await chooseTemple(user)
    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await user.click(screen.getByRole('button', { name: 'Cart, 1 item' }))
    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: 'Place order' }))
    expect(await screen.findByRole('heading', { name: 'Order placed' })).toBeInTheDocument()
  })
})

describe('P5 - automated accessibility checks (axe)', () => {
  it('ordering page with cart and form has no violations', async () => {
    const user = userEvent.setup()
    const { container } = renderApp()
    await chooseTemple(user)
    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await screen.findByLabelText('Collection counter')
    await user.click(screen.getByRole('button', { name: 'Place order' })) // shows the error messages
    expect(await violationsIn(container)).toEqual([])
  })

  it('order confirmation has no violations', async () => {
    const user = userEvent.setup()
    const { container } = renderApp()
    await chooseTemple(user)
    await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: 'Place order' }))
    await screen.findByRole('heading', { name: 'Order placed' })
    expect(await violationsIn(container)).toEqual([])
  })

  it('orders list has no violations', async () => {
    const { container } = renderApp('/orders', { staff: true })
    await screen.findByText(/orders found/)
    expect(await violationsIn(container)).toEqual([])
  })

  it('staff login has no violations', async () => {
    const { container } = renderApp('/staff-login')
    await screen.findByRole('heading', { name: 'Staff login' })
    expect(await violationsIn(container)).toEqual([])
  })
})
