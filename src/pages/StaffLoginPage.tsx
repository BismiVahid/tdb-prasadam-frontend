import { useId, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { DEMO_STAFF_PIN } from '../auth/StaffAuthProvider'
import { useStaffAuth } from '../auth/StaffAuthContext'
import { inputClass, labelClass, primaryButton } from '../components/ui'

export function StaffLoginPage() {
  const { isStaff, login } = useStaffAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/orders'

  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const pinId = useId()

  if (isStaff) return <Navigate to={from} replace />

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (login(pin)) {
      navigate(from, { replace: true })
    } else {
      setError('Incorrect PIN. Please try again.')
      setPin('')
      document.getElementById(pinId)?.focus()
    }
  }

  return (
    <div className="max-w-md">
      <h1 className="mb-2 text-2xl font-bold text-slate-900">Staff login</h1>
      <p className="mb-4 text-slate-700">The orders screen is for temple counter staff only.</p>

      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor={pinId} className={labelClass}>
          Staff PIN
        </label>
        <input
          id={pinId}
          type="password"
          inputMode="numeric"
          autoComplete="off"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${pinId}-error` : undefined}
          className={inputClass}
        />
        {error && (
          <p id={`${pinId}-error`} role="alert" className="mt-1 text-sm font-medium text-red-800">
            {error}
          </p>
        )}
        <button type="submit" className={`${primaryButton} mt-4 w-full`}>
          Log in
        </button>
      </form>

      <p className="mt-4 text-sm text-slate-700">Demo only: the PIN is {DEMO_STAFF_PIN}.</p>
    </div>
  )
}
