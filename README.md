# Boutique TypeScript — catalogue & panier

A small **TypeScript learning project**: a storefront with a header (including the *panier*),
an intentionally empty left column, a catalog + product detail on the right, and a footer.

## Run it

```bash
npm install
npm run dev      # open the URL printed by Vite
npm run build    # strict type check + production build
npm run preview  # serve the production build
```

## Layout

```
header  → brand, navigation, panier button + cart drawer
main    → [ empty reserved column ] [ catalogue + fiche produit ]
footer  → demo notice
```

The left `<aside>` is deliberately blank. It exists to show a two-column grid and can later hold
filters, a menu, or marketing content.

## What the TypeScript demonstrates

| Concept | Where |
| --- | --- |
| `interface`, `type` unions, `readonly` | `src/types.ts` |
| `as const satisfies` on data | `src/data/products.ts` |
| Generic class `Cart<T extends Priced>` | `src/lib/cart.ts` |
| `Map`, getters, observer callbacks | `src/lib/cart.ts` |
| `unknown` + type guard for `localStorage` | `src/lib/storage.ts` |
| Generic DOM helpers (`querySelector<T>`, `createElement<K>`) | `src/ui/dom.ts` |
| Event delegation with `instanceof HTMLElement` | `src/main.ts` |
| `Intl.NumberFormat` for currency | `src/lib/format.ts` |

`tsconfig.json` runs with `strict`, `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`.

## Behavior

- Filter products by category.
- Click **Voir la fiche** to update the product detail panel.
- Add items, change quantities, or remove items in the cart drawer.
- The cart is saved to `localStorage` and restored on reload.
- **Simuler la commande** is a local demo only — nothing is sent anywhere.
