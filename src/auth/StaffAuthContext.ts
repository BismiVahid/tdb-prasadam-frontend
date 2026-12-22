import { createContext, useContext } from 'react'

export interface StaffAuthValue {
  isStaff: boolean
  /** Returns true when the PIN is correct and the staff session starts. */
  login: (pin: string) => boolean
  logout: () => void
}

export const StaffAuthContext = createContext<StaffAuthValue | null>(null)

export function useStaffAuth(): StaffAuthValue {
  const value = useContext(StaffAuthContext)
  if (!value) throw new Error('useStaffAuth must be used inside <StaffAuthProvider>')
  return value
}
