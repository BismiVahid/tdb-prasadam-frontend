import { render } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { STAFF_SESSION_KEY, StaffAuthProvider } from '../auth/StaffAuthProvider'
import { CartProvider } from '../cart/CartProvider'
import { CartViewProvider } from '../cart/CartViewProvider'
import { createQueryClient } from '../lib/queryClient'

/**
 * Renders the whole app at `route` with fresh query cache and in-memory routing.
 * Pass `{ staff: true }` to start with a logged-in staff session.
 */
export function renderApp(route = '/', { staff = false } = {}) {
  if (staff) sessionStorage.setItem(STAFF_SESSION_KEY, 'true')
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter initialEntries={[route]}>
        <StaffAuthProvider>
          <CartProvider>
            <CartViewProvider>
              <App />
            </CartViewProvider>
          </CartProvider>
        </StaffAuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}
