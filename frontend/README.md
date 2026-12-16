# VedikCare — storefront frontend (v2)

A ground-up rebuild of the vedikcare.com storefront. Frontend only: it talks to the
**existing** `/api/*` functions (Supabase, Razorpay, Shadowfax, Resend) with unchanged
request/response contracts, and shares the live site's browser storage keys
(`vedikcare-cart` v3, `vc-pincode`, `vc-coupon`, `vc-checkout-draft`), so carts carry over.

## Run

```bash
npm install
npm run dev        # http://localhost:5173 — /api proxied to https://www.vedikcare.com
npm run build      # typecheck → client build → SSR build → prerender + sitemap
npm run preview    # http://localhost:4173 — serves dist/, /api proxied the same way
```

Point the proxy elsewhere (e.g. a Vercel preview with test-mode Razorpay keys) with
`VEDIKCARE_API_ORIGIN=https://<preview>.vercel.app npm run dev`.

> The proxy targets **production** by default. Browsing, pincode checks and coupon
> validation are read-only, but completing checkout would create a real order and open
> live Razorpay. Use a test-mode backend before testing payments end to end.

## Deploy (into the existing Vercel project)

1. Copy this folder's contents over the old frontend source on a **new branch** of the
   real repository, keeping `/api`, Supabase and env vars as they are.
2. Merge the `vercel.json` here with the existing one (it adds `cleanUrls`, the
   `/app.html` SPA fallback and asset caching; `/api/*` is excluded from rewrites).
3. Deploy a Vercel **preview**, test checkout with Razorpay test keys, then promote.

The admin area (`/admin`, `/admin/login`) is **not** part of this rebuild — its source
was not available. Keep the existing admin build/routes when merging.

## Structure

```
src/content/      verified copy: site.ts (product, prices, nutrition, FAQs, company),
                  story.ts (founder story), legal.json (policies, verbatim)
src/lib/          api client, pricing, zod validation, cart store, SEO head + JSON-LD
src/components/   layout (header, mega menu, drawers, footer), ui primitives,
                  product (ProductStage 3D platform, gallery, nutrition table), home sections
src/pages/        one file per route
scripts/          prerender.mjs (static HTML per public route + sitemap), optimize-images.mjs
qa/               sweep.mjs, flows.mjs, sections.mjs, perf.mjs, cls.mjs (Playwright + Edge)
```

## QA

With `npm run preview` running: `npm run qa:sweep` (every route × 4 widths: console
errors, overflow, unrevealed content, screenshots in `qa/shots/`) and `npm run qa:flows`
(cart, checkout validation, pincode, coupon, search, menus, 3D stage, reduced motion).
`qa:flows` aborts any request to order-creation or message-sending endpoints.
