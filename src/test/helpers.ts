import { screen, within } from '@testing-library/react'
import type userEvent from '@testing-library/user-event'

export type User = ReturnType<typeof userEvent.setup>

/** Picks the <option> whose text matches, because selectOptions needs an exact value or element. */
export async function pick(user: User, select: HTMLElement, name: RegExp | string) {
  await user.selectOptions(select, within(select).getByRole('option', { name }))
}

export async function chooseTemple(user: User, name: RegExp | string = /Sabarimala/) {
  await pick(user, await screen.findByLabelText('Temple'), name)
  await screen.findByText('Aravana')
}
