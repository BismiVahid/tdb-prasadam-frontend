import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from './utils'

describe('staff access', () => {
  it('hides the Orders link from the public and shows Staff login', async () => {
    renderApp()
    expect(await screen.findByRole('link', { name: 'Staff login' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Orders' })).not.toBeInTheDocument()
  })

  it('sends a logged-out visitor from /orders to the login, and rejects a wrong PIN', async () => {
    const user = userEvent.setup()
    renderApp('/orders')
    expect(await screen.findByRole('heading', { name: 'Staff login' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Staff PIN'), '0000')
    await user.click(screen.getByRole('button', { name: 'Log in' }))
    expect(screen.getByLabelText('Staff PIN')).toHaveAccessibleDescription('Incorrect PIN. Please try again.')
    expect(screen.getByRole('heading', { name: 'Staff login' })).toBeInTheDocument()
  })

  it('logs staff in with the right PIN, returns to the page they wanted, and logs out', async () => {
    const user = userEvent.setup()
    renderApp('/orders?status=CANCELLED')
    await user.type(await screen.findByLabelText('Staff PIN'), '1234')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('heading', { name: 'Orders' })).toBeInTheDocument()
    expect(screen.getByLabelText('Status')).toHaveValue('CANCELLED')

    await user.click(screen.getByRole('button', { name: 'Log out' }))
    expect(await screen.findByRole('link', { name: 'Staff login' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Orders' })).not.toBeInTheDocument()
  })
})
