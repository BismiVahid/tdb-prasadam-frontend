import { useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ApiError, createOrder, type Order } from '../api'
import { useCart } from '../cart/CartContext'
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

interface OrderFormProps {
  templeId: string
  onPlaced: (order: Order) => void
}

export function OrderForm({ templeId, onPlaced }: OrderFormProps) {
  const { lines, clear } = useCart()
  const counters = useCounters(templeId)
  const queryClient = useQueryClient()
  const placeOrder = useMutation({
    mutationFn: createOrder,
    // The Orders page must show the new order, not a cached list.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] }),
  })

  const [values, setValues] = useState<OrderFormValues>(initialValues)
  const [errors, setErrors] = useState<OrderFormErrors>({})
  // After the first submit attempt we re-validate on every change.
  const [attempted, setAttempted] = useState(false)

  // Blocks a second submit while one is in flight. A ref updates instantly,
  // so it also stops a fast double-click that React has not re-rendered yet.
  const inFlight = useRef(false)
  const baseId = useId()
  const fieldId = (name: keyof OrderFormValues) => `${baseId}-${name}`

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const next = { ...values, [event.target.name]: event.target.value }
    setValues(next)
    if (attempted) setErrors(validateOrderForm(next))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current) return

    setAttempted(true)
    const found = validateOrderForm(values)
    setErrors(found)
    const firstInvalid = ORDER_FORM_FIELDS.find((name) => found[name])
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus()
      return
    }

    inFlight.current = true
    try {
      const order = await placeOrder.mutateAsync({
        templeId,
        devoteeName: values.devoteeName.trim(),
        phone: values.phone.replace(/\s+/g, ''),
        counterId: values.counterId,
        collectionDate: values.collectionDate,
        lines: lines.map((l) => ({ itemId: l.itemId, quantity: l.quantity })),
      })
      clear()
      onPlaced(order)
    } catch {
      // The error is shown below. Cart and form values are left untouched.
    } finally {
      inFlight.current = false
    }
  }

  const submitError =
    placeOrder.error instanceof ApiError && placeOrder.error.code === 'VALIDATION'
      ? placeOrder.error.message
      : 'We could not place your order. Your cart and details are safe, please try again.'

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

      {placeOrder.isError && (
        <p role="alert" className="mt-4 rounded-md border border-red-700 bg-red-50 p-3 font-medium text-red-900">
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={placeOrder.isPending}
        aria-busy={placeOrder.isPending}
        className={`${primaryButton} mt-4 w-full`}
      >
        {placeOrder.isPending ? 'Placing order…' : placeOrder.isError ? 'Try again' : 'Place order'}
      </button>
    </form>
  )
}
