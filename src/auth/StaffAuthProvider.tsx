import { useMemo, useState, type ReactNode } from 'react'
import { StaffAuthContext, type StaffAuthValue } from './StaffAuthContext'

/**
 * DEMO ONLY. This is a front-end gate for the exercise: it hides the staff screen
 * from the public but cannot protect data. A real deployment must authenticate
 * staff on the server and have the API reject requests without a valid session.
 */
export const DEMO_STAFF_PIN = '1234'
export const STAFF_SESSION_KEY = 'tdb-staff-session'

function readSession(): boolean {
  try {
    return sessionStorage.getItem(STAFF_SESSION_KEY) === 'true'
  } catch {
    return false
  }
}

export function StaffAuthProvider({ children }: { children: ReactNode }) {
  const [isStaff, setIsStaff] = useState(readSession)

  const value = useMemo<StaffAuthValue>(
    () => ({
      isStaff,
      login: (pin) => {
        if (pin !== DEMO_STAFF_PIN) return false
        try {
          // sessionStorage: the login ends when the browser tab is closed.
          sessionStorage.setItem(STAFF_SESSION_KEY, 'true')
        } catch {
          // Storage blocked: the login still works until the page is refreshed.
        }
        setIsStaff(true)
        return true
      },
      logout: () => {
        try {
          sessionStorage.removeItem(STAFF_SESSION_KEY)
        } catch {
          // ignore
        }
        setIsStaff(false)
      },
    }),
    [isStaff],
  )

  return <StaffAuthContext.Provider value={value}>{children}</StaffAuthContext.Provider>
}
