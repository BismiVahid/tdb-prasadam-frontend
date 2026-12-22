import { NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { RequireStaff } from './auth/RequireStaff'
import { useStaffAuth } from './auth/StaffAuthContext'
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

  return (
    <>
      <header className="bg-orange-950 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <p className="text-lg font-bold">TDB Prasadam</p>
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
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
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
    </>
  )
}
