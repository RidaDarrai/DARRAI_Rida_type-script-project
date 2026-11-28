import type { SavedLine } from '../types';

const STORAGE_KEY = 'boutique-typescript:panier';

/**
 * Data read from localStorage is `unknown` at first. A user (or an old version
 * of the app) may have written anything there, so we validate it before use.
 */
function isSavedLine(value: unknown): value is SavedLine {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return typeof record['id'] === 'string' && typeof record['quantity'] === 'number';
}

export function loadCart(): SavedLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isSavedLine);
  } catch {
    return [];
  }
}

export function saveCart(lines: readonly SavedLine[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Storage can be disabled (private browsing, quota); the cart still works in memory.
  }
}
