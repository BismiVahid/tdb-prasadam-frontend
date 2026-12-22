import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { configureMockApi } from '../api'
import { chooseTemple, pick } from './helpers'
import { renderApp } from './utils'

describe('P1 - items list', () => {
  it('shows active items, filters by search and hides inactive items', async () => {
    const user = userEvent.setup()
    renderApp()
    await chooseTemple(user)

    expect(screen.getByText('Appam')).toBeInTheDocument()
    expect(screen.queryByText('Sarkara Payasam')).not.toBeInTheDocument() // inactive

    await user.type(screen.getByLabelText('Search prasadam'), 'ara')
    expect(screen.getByText('Aravana')).toBeInTheDocument()
    expect(screen.queryByText('Appam')).not.toBeInTheDocument()
  })

  it('shows prices in rupees', async () => {
    const user = userEvent.setup()
    renderApp()
    await chooseTemple(user)
    expect(screen.getByText('Aravana').closest('li')).toHaveTextContent('₹100')
  })

  it('shows a message when nothing matches', async () => {
    const user = userEvent.setup()
    renderApp()
    await chooseTemple(user)
    await user.type(screen.getByLabelText('Search prasadam'), 'zzz')
    expect(screen.getByText(/No prasadam matches "zzz"/)).toBeInTheDocument()
  })

  it('shows an error when loading fails and recovers on retry', async () => {
    const user = userEvent.setup()
    renderApp()
    await pick(user, await screen.findByLabelText('Temple'), /Sabarimala/)
    // The temples loaded; now make the items call fail.
    configureMockApi({ failureRate: 1 })
    await pick(user, screen.getByLabelText('Temple'), /Padmanabhaswamy/)

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not load the prasadam items/i)

    configureMockApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Payasam')).toBeInTheDocument()
  })
})
