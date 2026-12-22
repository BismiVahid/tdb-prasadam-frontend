import { isPastDate } from './date'
import { isValidPhone } from './validation'

export interface OrderFormValues {
  devoteeName: string
  phone: string
  counterId: string
  collectionDate: string
}

export type OrderFormErrors = Partial<Record<keyof OrderFormValues, string>>

/** Field order, used to focus the first invalid field. */
export const ORDER_FORM_FIELDS: (keyof OrderFormValues)[] = [
  'devoteeName',
  'phone',
  'counterId',
  'collectionDate',
]

export function validateOrderForm(values: OrderFormValues): OrderFormErrors {
  const errors: OrderFormErrors = {}

  if (values.devoteeName.trim().length < 2) {
    errors.devoteeName = 'Enter the devotee name (at least 2 characters).'
  }

  if (!isValidPhone(values.phone.replace(/\s+/g, ''))) {
    errors.phone = 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.'
  }

  if (!values.counterId) {
    errors.counterId = 'Select a collection counter.'
  }

  if (!values.collectionDate) {
    errors.collectionDate = 'Select the collection date.'
  } else if (isPastDate(values.collectionDate)) {
    errors.collectionDate = 'Collection date cannot be in the past.'
  }

  return errors
}
