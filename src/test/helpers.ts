import { fireEvent, screen, within } from '@testing-library/react'
import type userEvent from '@testing-library/user-event'
import { addDaysISO } from '../lib/date'

export type User = ReturnType<typeof userEvent.setup>

/** Picks the <option> whose text matches, because selectOptions needs an exact value or element. */
export async function pick(user: User, select: HTMLElement, name: RegExp | string) {
  await user.selectOptions(select, within(select).getByRole('option', { name }))
}

export async function chooseTemple(user: User, name: RegExp | string = /Sabarimala/) {
  await pick(user, await screen.findByLabelText('Temple'), name)
  await screen.findByText('Aravana')
}

export async function fillValidForm(user: User) {
  await user.type(screen.getByLabelText('Devotee name'), 'Anil Nair')
  await user.type(screen.getByLabelText('Phone number'), '9847012345')
  await pick(user, await screen.findByLabelText('Collection counter'), /Counter A/)
  fireEvent.change(screen.getByLabelText('Collection date'), { target: { value: addDaysISO(2) } })
}

/** jsdom has no matchMedia, so tests that need a phone-sized screen provide one. */
export function useSmallScreen() {
  window.matchMedia = ((query: string) => ({
    matches: false, // (min-width: 1024px) does not match: a phone or tablet
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
}
