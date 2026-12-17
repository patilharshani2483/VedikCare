# VedikCare — backend

`server.mjs` is a dependency-free Node server that runs the whole site on one port:

- serves the built storefront (`frontend/dist`): clean URLs, SPA fallback, 404 page, immutable caching for `/assets`;
- forwards every `/api/*` request unchanged to the **real VedikCare API** (`API_ORIGIN`, default https://www.vedikcare.com).

The API itself — orders, Razorpay payment verification, coupons, offers, the database and admin — **runs on the live
server; its source is not in this repository**. This server never creates, fakes or simulates an order or a payment.
To host the API here later, put its source in this folder, keep secrets (e.g. the Razorpay key secret) in a server-side
`.env`, and point `API_ORIGIN` at it.

```bash
npm run build          # from the repo root: builds frontend/dist
npm start              # http://localhost:8080
PORT=3000 API_ORIGIN=https://www.vedikcare.com npm start   # optional overrides (see .env.example)
```

## How the frontend reaches it

| Environment            | `/api/*` goes to                                       |
| ---------------------- | ------------------------------------------------------ |
| `npm start` (this server) | `server.mjs` proxy → `API_ORIGIN` |
| `npm run dev` / preview | Vite proxy → `API_ORIGIN` (default `https://www.vedikcare.com`) |
| Production (Vercel)     | Same origin: `vercel.json` excludes `/api/` from the SPA rewrite |

## API contract used by the frontend

| Method | Endpoint                         | Used by                                   | Purpose |
| ------ | -------------------------------- | ----------------------------------------- | ------- |
| POST   | `/api/orders/create`             | `src/pages/Checkout.tsx`                  | Create an order (COD, or a Razorpay order for online payment) |
| POST   | `/api/orders/verify`             | `src/pages/Checkout.tsx`                  | Server-side Razorpay signature verification → order token |
| GET    | `/api/order/:token`              | `src/pages/OrderStatus.tsx`               | Order confirmation and live status |
| GET    | `/api/order/:token/invoice`      | `src/pages/OrderStatus.tsx`               | Invoice PDF download |
| POST   | `/api/order/lookup`              | `src/pages/Track.tsx`                     | Find an order by order number + phone/email |
| POST   | `/api/order/remind`              | `src/pages/Track.tsx`                     | Email/SMS the customer their order links |
| POST   | `/api/coupons/validate`          | `src/pages/Checkout.tsx`                  | Validate a coupon code |
| GET    | `/api/offers`                    | `src/hooks/useOffers.ts`                  | Live offers from the admin |
| GET    | `/api/shipping/quote?pincode&qty`| `src/hooks/useShippingQuote.ts`           | Delivery serviceability and charges |
| GET    | `/api/pincode/:pincode`          | `src/pages/Checkout.tsx`                  | City/state autofill |
| POST   | `/api/contact`                   | Contact page, launch sign-up, newsletter  | Message to the team inbox (zod `contactSchema` in `src/lib/validation.ts`) |

Payment rules the frontend relies on: the Razorpay **key secret stays on the server**, payment
success is decided only by `/api/orders/verify`, and repeat submits reuse the pending order
(`Checkout.tsx` keys it by cart + customer) so no duplicate orders are created.
