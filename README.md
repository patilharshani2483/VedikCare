# VedikCare

```
VedikCare/
├── frontend/                 React 19 + Vite storefront (this redesign)
│   ├── public/assets/        Product, ingredient, brand and how-to images (WebP/JPG)
│   ├── src/
│   │   ├── components/
│   │   │   ├── home/         Home sections: Hero, QuickShop, Showcase, IngredientStory, Lifestyle, HowToUse, …
│   │   │   ├── layout/       Header, Footer, MobileMenu, SearchDialog, AnnouncementBar
│   │   │   ├── product/      ProductCard, QuickView, Gallery, ProductStage (3D stage)
│   │   │   ├── cart/         CartDrawer, cart lines
│   │   │   └── ui/           Button, Icon, QtyStepper, Accordion, Tabs, Picture, …
│   │   ├── pages/            Route pages: Home, Shop, Cart, Checkout, OrderStatus, Track, Contact, About, …
│   │   ├── content/          Verified product, nutrition, policy and story copy (single source of truth)
│   │   ├── hooks/            useDialog, useMotion, useReveal, useQuickAdd, useShippingQuote, …
│   │   ├── lib/              cart store (zustand), API client, pricing, money, validation (zod), SEO
│   │   └── styles/           tokens.css (palette), base.css, motion.css, fonts.css
│   ├── scripts/              prerender.mjs (static HTML for every route), optimize-images.mjs
│   └── qa/                   Playwright checks: flows, sweep, screenshots, performance
└── backend/                  API contract — the backend itself runs on the live server (see backend/README.md)
```

Run the storefront: `cd frontend && npm install && npm run dev` (http://localhost:5173, `/api` proxied to the live API).
Production build: `npm run build` (type-check, client + SSR build, prerender).
