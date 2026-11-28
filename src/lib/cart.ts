import type { CartLine, Priced, SavedLine } from '../types';

type Listener<T extends Priced> = (lines: readonly CartLine<T>[]) => void;

const MAX_QUANTITY = 99;

/**
 * Generic cart: `T` can be any item with an `id` and a `price`.
 * The class does not know anything about the DOM or about products.
 */
export class Cart<T extends Priced> {
  private readonly lines = new Map<string, CartLine<T>>();
  private readonly listeners = new Set<Listener<T>>();

  add(product: T, quantity = 1): void {
    if (!Number.isInteger(quantity) || quantity < 1) return;

    const existing = this.lines.get(product.id);
    if (existing) {
      existing.quantity = Math.min(existing.quantity + quantity, MAX_QUANTITY);
    } else {
      this.lines.set(product.id, { product, quantity: Math.min(quantity, MAX_QUANTITY) });
    }
    this.notify();
  }

  setQuantity(id: string, quantity: number): void {
    const line = this.lines.get(id);
    if (!line) return;

    if (quantity < 1) {
      this.remove(id);
      return;
    }
    line.quantity = Math.min(Math.floor(quantity), MAX_QUANTITY);
    this.notify();
  }

  remove(id: string): void {
    if (this.lines.delete(id)) this.notify();
  }

  clear(): void {
    if (this.lines.size === 0) return;
    this.lines.clear();
    this.notify();
  }

  getLines(): readonly CartLine<T>[] {
    return [...this.lines.values()];
  }

  quantityOf(id: string): number {
    return this.lines.get(id)?.quantity ?? 0;
  }

  get count(): number {
    return [...this.lines.values()].reduce((total, line) => total + line.quantity, 0);
  }

  get subtotal(): number {
    return [...this.lines.values()].reduce(
      (total, line) => total + line.product.price * line.quantity,
      0,
    );
  }

  /** Subscribe to changes. Returns an unsubscribe function. */
  onChange(listener: Listener<T>): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Rebuild the cart from persisted ids and quantities. */
  restore(saved: readonly SavedLine[], lookup: (id: string) => T | undefined): void {
    this.lines.clear();
    for (const entry of saved) {
      const product = lookup(entry.id);
      if (!product) continue;
      if (!Number.isInteger(entry.quantity) || entry.quantity < 1) continue;
      this.lines.set(product.id, {
        product,
        quantity: Math.min(entry.quantity, MAX_QUANTITY),
      });
    }
    this.notify();
  }

  serialize(): SavedLine[] {
    return this.getLines().map(({ product, quantity }) => ({ id: product.id, quantity }));
  }

  private notify(): void {
    const snapshot = this.getLines();
    for (const listener of this.listeners) listener(snapshot);
  }
}
