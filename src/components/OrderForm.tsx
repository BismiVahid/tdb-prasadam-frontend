import { useId, useState, type ChangeEvent, type FormEvent } from 'react'
import { useCounters } from '../hooks/queries'
import { todayISO } from '../lib/date'
import {
  ORDER_FORM_FIELDS,
  validateOrderForm,
  type OrderFormErrors,
  type OrderFormValues,
} from '../lib/orderForm'
import { ErrorMessage, LoadingMessage } from './Feedback'
import { inputClass, labelClass, primaryButton } from './ui'

const initialValues: OrderFormValues = {
  devoteeName: '',
  phone: '',
  counterId: '',
  collectionDate: '',
}

export function OrderForm({ templeId }: { templeId: string }) {
  const counters = useCounters(templeId)

  const [values, setValues] = useState<OrderFormValues>(initialValues)
  const [errors, setErrors] = useState<OrderFormErrors>({})
  // After the first submit attempt we re-validate on every change.
  const [attempted, setAttempted] = useState(false)

  const baseId = useId()
  const fieldId = (name: keyof OrderFormValues) => `${baseId}-${name}`

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const next = { ...values, [event.target.name]: event.target.value }
    setValues(next)
    if (attempted) setErrors(validateOrderForm(next))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setAttempted(true)
    const found = validateOrderForm(values)
    setErrors(found)
    const firstInvalid = ORDER_FORM_FIELDS.find((name) => found[name])
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus()
      return
    }

    // The form is valid. Sending the order to the API is added in P3.
  }

  function describe(name: keyof OrderFormValues) {
    return {
      id: fieldId(name),
      name,
      'aria-invalid': errors[name] ? (true as const) : undefined,
      'aria-describedby': errors[name] ? `${fieldId(name)}-error` : undefined,
    }
  }

  const fieldError = (name: keyof OrderFormValues) =>
    errors[name] && (
      <p id={`${fieldId(name)}-error`} role="alert" className="mt-1 text-sm font-medium text-red-800">
        {errors[name]}
      </p>
    )

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 border-t border-slate-300 pt-4">
      <h3 className="mb-3 text-lg font-bold text-slate-900">Collection details</h3>

      <div className="grid gap-4">
        <div>
          <label htmlFor={fieldId('devoteeName')} className={labelClass}>
            Devotee name
          </label>
          <input
            {...describe('devoteeName')}
            type="text"
            autoComplete="name"
            value={values.devoteeName}
            onChange={handleChange}
            className={inputClass}
          />
          {fieldError('devoteeName')}
        </div>

        <div>
          <label htmlFor={fieldId('phone')} className={labelClass}>
            Phone number
          </label>
          <input
            {...describe('phone')}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            value={values.phone}
            onChange={handleChange}
            className={inputClass}
          />
          {fieldError('phone')}
        </div>

        <div>
          <label htmlFor={fieldId('counterId')} className={labelClass}>
            Collection counter
          </label>
          {counters.isPending && <LoadingMessage>Loading counters…</LoadingMessage>}
          {counters.isError && (
            <ErrorMessage
              message="We could not load the collection counters."
              onRetry={() => void counters.refetch()}
              retrying={counters.isFetching}
            />
          )}
          {counters.data && (
            <select
              {...describe('counterId')}
              value={values.counterId}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">Select a counter</option>
              {counters.data.map((counter) => (
                <option key={counter.id} value={counter.id}>
                  {counter.name}
                </option>
              ))}
            </select>
          )}
          {fieldError('counterId')}
        </div>

        <div>
          <label htmlFor={fieldId('collectionDate')} className={labelClass}>
            Collection date
          </label>
          <input
            {...describe('collectionDate')}
            type="date"
            min={todayISO()}
            value={values.collectionDate}
            onChange={handleChange}
            className={inputClass}
          />
          {fieldError('collectionDate')}
        </div>
      </div>

      <button type="submit" className={`${primaryButton} mt-4 w-full`}>
        Place order
      </button>
    </form>
  )
}
