# TDB Prasadam Frontend

Prasadam (temple food offering) pre-order app for the Travancore Devaswom Board.
React 19 + TypeScript (strict) + Vite, Tailwind CSS, React Router and TanStack Query.
There is no backend: `src/api/` is a typed in-memory mock API with a random 200-1000 ms
delay and a configurable failure rate (default 10%).

## Run the app

```bash
npm install
npm run dev        # http://localhost:5173
```

## Run the tests and the build

```bash
npm test           # Vitest + React Testing Library (45 tests)
npm run build      # tsc -b (type-check) + production build
npm run lint
```

## Screens

- `/` **Order**: pick a temple, search items, cart, order form, confirmation.
  The cart icon in the header shows the item count. On a phone it opens the cart full screen.
- `/orders` **Orders** (counter staff only): filter by temple, date and status, search by phone,
  pages, cancel an order. Filters and page live in the URL, so a refresh keeps them.
- `/staff-login` **Staff login**. Demo PIN: `1234`. The session lasts until the tab is closed.

## Pull requests

| # | Problem | PR |
|---|---------|----|
| 1 | Items list (and mock API, tooling) | https://github.com/BismiVahid/tdb-prasadam-frontend/pull/1 |
| 2 | Cart and order form | https://github.com/BismiVahid/tdb-prasadam-frontend/pull/2 |
| 3 | Order confirmation | https://github.com/BismiVahid/tdb-prasadam-frontend/pull/3 |
| 4 | Orders list (and staff login) | https://github.com/BismiVahid/tdb-prasadam-frontend/pull/4 |
| 5 | Mobile and accessibility | https://github.com/BismiVahid/tdb-prasadam-frontend/pull/5 |

## Project structure

```
src/api/         mock API: types, seed data, delay/failure client, functions, tests
src/auth/        demo staff login (PIN in sessionStorage) and route guard
src/cart/        cart reducer, localStorage persistence, cart context, mobile cart view
src/components/  ItemsList, CartPanel, CartButton, OrderForm, OrderConfirmation, OrderCard, ...
src/pages/       OrderPage, OrdersPage, StaffLoginPage
src/hooks/       data queries, useMediaQuery
src/lib/         date, format, validation helpers
src/test/        component tests (items, cart, place order, orders, staff, accessibility)
```

## Mobile and accessibility

- Works at 360 px wide with no horizontal scrolling; touch targets are at least 44 px.
- Whole ordering flow works with the keyboard alone (a skip link, visible focus rings,
  native form controls). Covered by `src/test/accessibility.test.tsx`.
- Every form field has a label. Errors are shown next to the field, linked with
  `aria-describedby`, announced with `role="alert"`, and focus moves to the first invalid field.
- The cart icon has the label "Cart, N items"; changes are announced through a status region.
  On a phone the cart opens as a dialog: focus moves into it, Escape closes it,
  and focus returns to the icon. The page behind is inert while it is open.
- Status is shown with text as well as colour. Colour pairs were checked with axe-core in a real
  browser (0 violations, including colour contrast) on every screen at 360 px and 1280 px.

## Assumptions

- Prices are whole rupees. A cart holds one temple's items; changing temple asks first.
- Phone: 10-digit Indian mobile starting with 6-9. Collection date: today or later.
- A simulated network failure never changes data, so retrying is always safe.
- Inactive items are returned by the API but hidden in the UI and rejected by `createOrder`.
- `getOrders(query)` takes filters plus `page` / `pageSize` and returns `{ items, total, page, pageSize }`.
- Staff access is a **front-end demo gate only** (mock PIN in `sessionStorage`). It hides the screen from
  the public but cannot protect data; a real deployment must authenticate staff on the server and make
  the API reject unauthenticated `getOrders` / `cancelOrder` calls.
- The mock data lives in memory, so a full page refresh restores the original seed data.
