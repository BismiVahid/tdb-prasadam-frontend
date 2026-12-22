// Shared Tailwind class strings. All colour pairs meet WCAG AA contrast (4.5:1).
const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700'

export const primaryButton = `inline-flex min-h-11 items-center justify-center rounded-md bg-orange-700 px-4 py-2 text-base font-semibold text-white hover:bg-orange-800 disabled:cursor-not-allowed disabled:bg-slate-600 ${focus}`

export const secondaryButton = `inline-flex min-h-11 items-center justify-center rounded-md border border-slate-600 bg-white px-4 py-2 text-base font-medium text-slate-900 hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-600 ${focus}`

export const dangerButton = `inline-flex min-h-11 items-center justify-center rounded-md border border-red-700 bg-white px-4 py-2 text-base font-medium text-red-800 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-70 ${focus}`

export const inputClass = `block min-h-11 w-full rounded-md border border-slate-600 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-600 ${focus}`

export const labelClass = 'mb-1 block text-sm font-semibold text-slate-900'

