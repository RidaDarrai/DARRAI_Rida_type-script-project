/**
 * Shared types for the storefront.
 *
 * Interfaces describe the shape of our domain objects; union types restrict the
 * values a category or filter may take, so typos become compile-time errors.
 */

export type Category = 'maison' | 'bureau' | 'accessoires';

export type Filter = Category | 'tous';

/** The minimum shape the generic Cart needs in order to price an item. */
export interface Priced {
  readonly id: string;
  readonly price: number;
}

/** A catalog product. `readonly` prevents accidental mutation after creation. */
export interface Product extends Priced {
  readonly name: string;
  readonly description: string;
  readonly category: Category;
  readonly emoji: string;
  readonly tint: string;
}

/** One line in the cart: a product plus the chosen quantity. */
export interface CartLine<T extends Priced> {
  readonly product: T;
  quantity: number;
}

/** Only these two fields are persisted in localStorage. */
export interface SavedLine {
  readonly id: string;
  readonly quantity: number;
}
