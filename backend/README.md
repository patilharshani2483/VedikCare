# VedikCare — backend

The backend (API, database, Razorpay payment integration, admin) **runs on the live server at
https://www.vedikcare.com** and its source code is **not in this repository**. Nothing in this folder
replaces it: the frontend talks to the real API through `/api`.

To put the backend source here, copy the existing server project into this folder (keep secrets
such as the Razorpay key secret in a server-side `.env`, never in the frontend), and point
`API_ORIGIN` in `frontend/vite.config.ts` at it for local development.

## How the frontend reaches it

| Environment            | `/api/*` goes to                                       |
| ---------------------- | ------------------------------------------------------ |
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
