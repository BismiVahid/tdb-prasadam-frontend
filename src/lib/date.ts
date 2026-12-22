/** Formats a Date as a local calendar date, YYYY-MM-DD. */
export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Today's local date, YYYY-MM-DD. */
export function todayISO(): string {
  return toISODate(new Date())
}

/** Local date `days` from today (negative for the past), YYYY-MM-DD. */
export function addDaysISO(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

/**
 * True when `isoDate` is strictly before today. YYYY-MM-DD strings sort
 * the same as the dates they describe, so a string compare avoids any
 * time-zone maths. Today itself is allowed.
 */
export function isPastDate(isoDate: string): boolean {
  return isoDate < todayISO()
}
