import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useStaffAuth } from './StaffAuthContext'

/** Shows its children to staff only; everyone else is sent to the staff login. */
export function RequireStaff({ children }: { children: ReactNode }) {
  const { isStaff } = useStaffAuth()
  const location = useLocation()

  if (!isStaff) {
    // Remember where they were going (including filters) so login can return there.
    return <Navigate to="/staff-login" replace state={{ from: location.pathname + location.search }} />
  }
  return children
}
