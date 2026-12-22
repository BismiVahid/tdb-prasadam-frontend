/** Indian mobile number: 10 digits starting with 6-9. */
export const PHONE_PATTERN = /^[6-9]\d{9}$/

export function isValidPhone(phone: string): boolean {
  return PHONE_PATTERN.test(phone)
}
