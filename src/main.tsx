import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { StaffAuthProvider } from './auth/StaffAuthProvider'
import { CartProvider } from './cart/CartProvider'
import { CartViewProvider } from './cart/CartViewProvider'
import { createQueryClient } from './lib/queryClient'
import './index.css'

const queryClient = createQueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <StaffAuthProvider>
          <CartProvider>
            <CartViewProvider>
              <App />
            </CartViewProvider>
          </CartProvider>
        </StaffAuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
