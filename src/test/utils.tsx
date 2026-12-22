import { render } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import App from '../App'
import { CartProvider } from '../cart/CartProvider'
import { createQueryClient } from '../lib/queryClient'

/** Renders the whole app with a fresh query cache. */
export function renderApp() {
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <CartProvider>
        <App />
      </CartProvider>
    </QueryClientProvider>,
  )
}
