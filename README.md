# Atelier — TypeScript storefront

A small TypeScript learning project: product catalog, product detail, and a working shopping cart (*panier*). The left column is intentionally empty; the catalog and product panel sit on the right.

## Screenshots

**Desktop — full page**

![Desktop storefront](docs/screenshots/desktop.png)

**Panier — open drawer**

![Cart drawer with two items](docs/screenshots/cart.png)

**Mobile — 390 px**

![Mobile storefront](docs/screenshots/mobile.png)

## Quick start

```bash
npm install
npm run dev      # open the URL Vite prints
npm run build    # strict type check + production build
```

## What it does

- Header with navigation and a **Panier** button; footer at the bottom.
- 6 products with category filters and a clickable product detail panel.
- Add, change quantity, remove, subtotal, and `localStorage` persistence.
- Checkout is simulated only — nothing is sent anywhere.

## TypeScript concepts

| Concept | File |
| --- | --- |
| Interfaces, unions, `readonly` | `src/types.ts` |
| `as const satisfies` | `src/data/products.ts` |
| Generic `Cart<T>`, `Map`, observers | `src/lib/cart.ts` |
| `unknown` + type guard for storage | `src/lib/storage.ts` |
| Generic DOM helpers, event delegation | `src/ui/dom.ts`, `src/main.ts` |

`tsconfig.json` uses `strict`, `noUncheckedIndexedAccess`, and `exactOptionalPropertyTypes`.
