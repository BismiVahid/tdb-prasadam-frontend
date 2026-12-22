import { NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { RequireStaff } from './auth/RequireStaff'
import { useStaffAuth } from './auth/StaffAuthContext'
import { useCartView } from './cart/CartViewContext'
import { CartButton } from './components/CartButton'
import { OrderPage } from './pages/OrderPage'
import { OrdersPage } from './pages/OrdersPage'
import { StaffLoginPage } from './pages/StaffLoginPage'

const navLink = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 items-center rounded-md px-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
    isActive ? 'bg-amber-100 text-orange-950' : 'text-white hover:bg-orange-900'
  }`

export default function App() {
  const { isStaff, logout } = useStaffAuth()
  const navigate = useNavigate()
  const { isOverlay } = useCartView()

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10 focus:rounded-md focus:bg-white focus:p-3 focus:text-slate-900"
      >
        Skip to main content
      </a>

      <header inert={isOverlay} className="bg-orange-950 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <p className="flex items-center gap-2 text-lg font-bold">
            <img src="/prasadam.svg" alt="" width="32" height="32" />
            TDB Prasadam
          </p>
          <nav aria-label="Main" className="flex gap-2">
            <NavLink to="/" end className={navLink}>
              Order
            </NavLink>
            {isStaff ? (
              <>
                <NavLink to="/orders" className={navLink}>
                  Orders
                </NavLink>
                <button
                  type="button"
                  className={`${navLink({ isActive: false })} cursor-pointer`}
                  onClick={() => {
                    logout()
                    navigate('/')
                  }}
                >
                  Log out
                </button>
              </>
            ) : (
              <NavLink to="/staff-login" className={navLink}>
                Staff login
              </NavLink>
            )}
            <CartButton />
          </nav>
        </div>
      </header>

      <div
        aria-hidden="true"
        className="bg-orange-950 bg-cover bg-bottom"
        style={{ backgroundImage: 'url(/temple-hero.svg)' }}
      >
        <div className="bg-gradient-to-r from-black/80 via-black/55 to-transparent">
          <div className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:min-h-96 sm:pt-12 sm:pb-24">
          <p className="max-w-md text-2xl font-bold text-white sm:text-4xl">Offer prasadam. Collect with ease.</p>
          <p className="mt-2 max-w-md text-base text-orange-50 sm:text-lg">
            Pre-order from your temple and collect at the counter on the day you choose.
          </p>
          </div>
        </div>
      </div>

      <main
        id="main"
        tabIndex={-1}
        className="relative mx-auto -mt-10 min-h-96 max-w-6xl rounded-3xl bg-white px-4 pb-8 pt-8 shadow-lg sm:px-8"
      >
        <Routes>
          <Route path="/" element={<OrderPage />} />
          <Route
            path="/orders"
            element={
              <RequireStaff>
                <OrdersPage />
              </RequireStaff>
            }
          />
          <Route path="/staff-login" element={<StaffLoginPage />} />
          <Route path="*" element={<p className="text-slate-900">Page not found.</p>} />
        </Routes>
      </main>

      <footer className="px-4 py-6 text-center text-sm text-slate-800">
        <span className="rounded-full bg-white/90 px-4 py-1">Travancore Devaswom Board · Prasadam pre-order</span>
      </footer>
    </>
  )
}
